import { describe, expect, test } from "bun:test"
import { AuthServiceClient } from "./AuthServiceClient"
import { AuthServiceConfig } from "./AuthServiceConfig"
import { BungieSessionAccess } from "./BungieSessionAccess"

const config = AuthServiceConfig.fromEnv({
    NODE_ENV: "test",
    AUTH_ISSUER: "https://auth.raidhub.io",
    AUTH_CLIENT_ID: "rhc_site",
    AUTH_REDIRECT_URI: "https://raidhub.io/api/auth/new/callback",
    AUTH_SECRET: "secret"
})

const held = { bungieAccess: { value: "held", expiresAt: Date.now() + 3_600_000 } }

async function refreshedWith(bungie: object) {
    const fetchFn = async (input: string | URL | Request) =>
        new Request(input).url.endsWith("/token")
            ? Response.json({ access_token: "a", refresh_token: "r2", expires_in: 900, bungie })
            : Response.json({
                  authorization_endpoint: "https://auth.raidhub.io/authorize",
                  token_endpoint: "https://auth.raidhub.io/token"
              })
    const result = await new AuthServiceClient(config, fetchFn as typeof fetch).refresh("r1")
    if (!result.ok) throw new Error(result.reason)
    return BungieSessionAccess.carryOver(result.tokens, held)
}

describe("Bungie access under the new sign-in", () => {
    test("hands the browser the newest token", async () => {
        const session = await refreshedWith({ access_token: "newer", expires_in: 3600 })
        expect(BungieSessionAccess.token(session)?.value).toBe("newer")
    })

    // Dropping it would hide the person's private data for as long as Bungie is struggling
    test("keeps the token already held when Bungie cannot renew it", async () => {
        const session = await refreshedWith({ error: "unavailable" })
        expect(BungieSessionAccess.token(session)?.value).toBe("held")
        expect(BungieSessionAccess.errors(session)).toEqual([])
    })

    test("asks for a new sign-in when Bungie no longer honours the authorization", async () => {
        const session = await refreshedWith({ error: "reauth_required" })
        expect(BungieSessionAccess.token(session)).toBeUndefined()
        expect(BungieSessionAccess.errors(session)).toEqual(["ExpiredBungieRefreshToken"])
    })
})
