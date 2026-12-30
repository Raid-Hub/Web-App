import { describe, expect, test } from "bun:test"
import { NextResponse } from "next/server"
import { AuthServiceConfig } from "./AuthServiceConfig"

describe("removing an auth cookie on an https site", () => {
    // A browser ignores any Set-Cookie for a __Secure- name that lacks Secure, leaving the person signed in.
    test("expires it in a way the browser accepts", () => {
        const config = AuthServiceConfig.fromEnv({
            NODE_ENV: "test",
            AUTH_ISSUER: "https://auth.raidhub.io",
            AUTH_CLIENT_ID: "rhc_site",
            AUTH_REDIRECT_URI: "https://raidhub.io/api/auth/new/callback",
            AUTH_SECRET: "secret"
        })
        const res = new NextResponse()

        config.expireCookie(res.cookies, config.sessionCookieName)

        const [cleared] = res.headers.getSetCookie()
        expect(cleared).toStartWith("__Secure-raidhub.session=;")
        expect(cleared).toContain("Secure;")
        expect(cleared).toContain("Max-Age=0")
    })
})
