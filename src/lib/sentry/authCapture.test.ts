import { Auth } from "@auth/core"
import { describe, expect, test } from "bun:test"
import { shouldSkipAuthServerCapture } from "./policy"

const origin = "https://raidhub.io"

/** The error Auth.js logs when a provider's callback arrives without the cookie set at sign-in. */
const callbackWithoutCookie = async (check: "state" | "pkce") => {
    const errors: Error[] = []
    await Auth(new Request(`${origin}/api/auth/callback/example?code=abc&state=xyz`), {
        basePath: "/api/auth",
        secret: "test-secret",
        trustHost: true,
        logger: { error: error => void errors.push(error) },
        providers: [
            {
                id: "example",
                name: "Example",
                type: "oauth",
                checks: [check],
                clientId: "id",
                clientSecret: "secret",
                authorization: "https://example.com/authorize",
                token: "https://example.com/token",
                userinfo: "https://example.com/me"
            }
        ]
    })
    return errors[0]
}

describe("shouldSkipAuthServerCapture", () => {
    test.each(["state", "pkce"] as const)(
        "skips a callback whose browser dropped the %s cookie",
        async check => {
            expect(shouldSkipAuthServerCapture(await callbackWithoutCookie(check))).toBe(true)
        }
    )

    test("reports a failure the person did not cause", () => {
        const error = new Error("Invalid client secret")

        expect(shouldSkipAuthServerCapture(error)).toBe(false)
    })
})
