import { describe, expect, test } from "bun:test"
import sessionCookies from "../../../../../routing/session-cookies.json"
import { AuthServiceConfig } from "./AuthServiceConfig"

// A name missing from the list makes next.config answer a signed-in visitor with no session.
describe("session cookie names that reach the session route", () => {
    test.each(["http://localhost:3000", "https://raidhub.io"])(
        "includes the cookie the new sign-in sets on %s",
        origin => {
            const config = AuthServiceConfig.fromEnv({
                NODE_ENV: "test",
                AUTH_ISSUER: "https://auth.raidhub.io",
                AUTH_CLIENT_ID: "rhc_site",
                AUTH_REDIRECT_URI: `${origin}/api/auth/new/callback`,
                AUTH_SECRET: "secret"
            })
            expect(sessionCookies).toContain(config.sessionCookieName)
        }
    )
})
