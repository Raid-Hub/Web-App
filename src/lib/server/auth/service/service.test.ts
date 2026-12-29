import { describe, expect, test } from "bun:test"
import { z } from "zod"
import { AccessTokenClaimsReader } from "./AccessTokenClaims"
import { AuthServiceClient } from "./AuthServiceClient"
import { AuthServiceConfig } from "./AuthServiceConfig"
import { Base64Url } from "./Base64Url"
import { CookieSealer } from "./CookieSealer"
import { Pkce } from "./Pkce"
import { ReturnTarget } from "./ReturnTarget"

const schema = z.object({ accessToken: z.string() })

describe("Pkce", () => {
    // Without a correct S256 challenge the auth service rejects every sign-in at the token step.
    test("derives the RFC 7636 appendix B challenge", async () => {
        expect(await Pkce.challengeFor("dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk")).toBe(
            "E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM"
        )
    })
})

describe("CookieSealer", () => {
    // A cookie that decrypts after tampering, or under another secret, would let a client forge a session.
    test("round-trips a payload", async () => {
        const sealer = new CookieSealer("secret-a")
        const sealed = await sealer.seal({ accessToken: "abc" })
        expect(await sealer.unseal(sealed, schema)).toEqual({ accessToken: "abc" })
    })

    test("rejects a tampered cookie", async () => {
        const sealer = new CookieSealer("secret-a")
        const bytes = Base64Url.decode(await sealer.seal({ accessToken: "abc" }))
        bytes[bytes.length - 1] ^= 1
        expect(await sealer.unseal(Base64Url.encode(bytes), schema)).toBeNull()
    })

    test("rejects a cookie sealed under another secret", async () => {
        const sealed = await new CookieSealer("secret-a").seal({ accessToken: "abc" })
        expect(await new CookieSealer("secret-b").unseal(sealed, schema)).toBeNull()
    })
})

describe("AccessTokenClaimsReader", () => {
    const jwt = (payload: object) =>
        `x.${Base64Url.encode(new TextEncoder().encode(JSON.stringify(payload)))}.y`

    // Membership ids arrive as JSON numbers or strings; mixing them up breaks id comparisons downstream.
    test("normalizes membership ids to strings", () => {
        const claims = AccessTokenClaimsReader.read(
            jwt({
                sub: "prf_1",
                role: "ADMIN",
                bungieMembershipIds: [123],
                destinyMembershipIds: ["4"]
            })
        )
        expect(claims?.bungieMembershipIds).toEqual(["123"])
        expect(claims?.destinyMembershipIds).toEqual(["4"])
    })

    test("returns null for a token without a subject", () => {
        expect(AccessTokenClaimsReader.read(jwt({ role: "USER" }))).toBeNull()
    })
})

describe("ReturnTarget", () => {
    const origin = "https://raidhub.io"

    // An absolute callbackUrl to another origin would turn sign-in into an open redirect.
    test("keeps same-origin paths", () => {
        expect(ReturnTarget.resolve("https://raidhub.io/profile/1?x=1#a", origin)).toBe(
            "/profile/1?x=1#a"
        )
        expect(ReturnTarget.resolve("/clans", origin)).toBe("/clans")
    })

    test("falls back to the home page for other origins", () => {
        expect(ReturnTarget.resolve("https://evil.example/steal", origin)).toBe("/")
        expect(ReturnTarget.resolve("//evil.example/steal", origin)).toBe("/")
        expect(ReturnTarget.resolve(null, origin)).toBe("/")
    })

    // The result is resolved against the origin again, where a leading // names another host.
    test.each([
        "/.//evil.example",
        "/..//evil.example",
        "https://raidhub.io//evil.example",
        "/.\\\\evil.example"
    ])("does not return a protocol-relative path for %p", candidate => {
        expect(ReturnTarget.resolve(candidate, origin)).toBe("/")
    })
})

describe("AuthServiceClient", () => {
    // A scope missing here means 403: raidhub:keys for the developer key page, raidhub:admin for every /admin call.
    test("the authorization URL asks for every scope the site needs", async () => {
        const config = AuthServiceConfig.fromEnv({
            NODE_ENV: "test",
            AUTH_ISSUER: "https://auth.raidhub.io",
            AUTH_CLIENT_ID: "rhc_site",
            AUTH_REDIRECT_URI: "https://raidhub.io/api/auth/new/callback",
            AUTH_SECRET: "secret"
        })
        const metadata = Response.json({
            authorization_endpoint: "https://auth.raidhub.io/authorize",
            token_endpoint: "https://auth.raidhub.io/token"
        })
        const client = new AuthServiceClient(config, async () => metadata)

        const url = await client.authorizationUrl({ state: "s", codeChallenge: "c" })

        expect(new URL(url).searchParams.get("scope")).toBe(
            "raidhub:read raidhub:player raidhub:keys raidhub:admin"
        )
    })

    const refreshAnswering = (status: number) => {
        const config = AuthServiceConfig.fromEnv({
            NODE_ENV: "test",
            AUTH_ISSUER: "https://auth.raidhub.io",
            AUTH_CLIENT_ID: "rhc_site",
            AUTH_REDIRECT_URI: "https://raidhub.io/api/auth/new/callback",
            AUTH_SECRET: "secret"
        })
        const fetchFn = async (input: string | URL | Request) =>
            new Request(input).url.endsWith("/token")
                ? new Response(null, { status })
                : Response.json({
                      authorization_endpoint: "https://auth.raidhub.io/authorize",
                      token_endpoint: "https://auth.raidhub.io/token"
                  })
        return new AuthServiceClient(config, fetchFn as typeof fetch).refresh("r")
    }

    // All website users share the server's IPs, so reading a throttled refresh as rejected signs them out together.
    test.each([408, 429, 503])("treats a %i refresh as temporary", async status => {
        expect(await refreshAnswering(status)).toEqual({ ok: false, reason: "unavailable" })
    })

    // A revoked or reused refresh token must end the session.
    test.each([400, 401])("treats a %i refresh as rejected", async status => {
        expect(await refreshAnswering(status)).toEqual({ ok: false, reason: "rejected" })
    })
})

describe("AuthServiceClient sign-out and removal", () => {
    const config = () =>
        AuthServiceConfig.fromEnv({
            NODE_ENV: "test",
            AUTH_ISSUER: "https://auth.raidhub.io",
            AUTH_CLIENT_ID: "rhc_site",
            AUTH_REDIRECT_URI: "https://raidhub.io/api/auth/new/callback",
            AUTH_SECRET: "secret"
        })

    test("removal is not reported done when the auth service refuses, so the account is not deleted with access left behind", async () => {
        const client = new AuthServiceClient(
            config(),
            async () => new Response(null, { status: 400 })
        )

        expect(await client.disconnect("t")).toBe(false)
    })

    test("removal is not reported done when the auth service cannot be reached", async () => {
        const client = new AuthServiceClient(config(), async () => {
            throw new Error("offline")
        })

        expect(await client.disconnect("t")).toBe(false)
    })

    test("the logout link names this client, so the auth service will return the browser to the site", () => {
        const url = new AuthServiceClient(config()).logoutUrl(new URL("https://raidhub.io/"))

        expect(url.searchParams.get("client_id")).toBe("rhc_site")
        expect(url.searchParams.get("return_to")).toBe("https://raidhub.io/")
    })
})
