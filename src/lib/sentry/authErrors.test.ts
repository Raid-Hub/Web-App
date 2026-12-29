import { AccessDenied, CallbackRouteError, OAuthCallbackError } from "@auth/core/errors"
import { describe, expect, test } from "bun:test"
import { classifyAuthError } from "./context"
import { shouldSkipAuthServerCapture } from "./policy"

// Auth.js hands the constructor the thrown error itself, which its types do not allow for.
const callbackFailure = (message: string) =>
    new CallbackRouteError(new Error(message) as unknown as string)

describe("which sign-in errors are reported", () => {
    test("a failure while handling the Bungie callback is reported, so a broken login is not invisible", () => {
        const err = callbackFailure("Turso connection closed")

        expect(shouldSkipAuthServerCapture(err)).toBe(false)
    })

    test("a sign-in that finds no Destiny membership is reported, because that person cannot get in", () => {
        const err = callbackFailure("No primary Destiny membership found")

        expect(shouldSkipAuthServerCapture(err)).toBe(false)
    })

    test("the underlying cause is kept, so the report says why the login failed", () => {
        const err = callbackFailure("Turso connection closed")

        expect(classifyAuthError(err).extra.auth_cause_message).toBe("Turso connection closed")
    })

    test("a person who declines on Bungie is not reported", () => {
        expect(shouldSkipAuthServerCapture(new AccessDenied("access_denied"))).toBe(true)
        expect(shouldSkipAuthServerCapture(new OAuthCallbackError("access_denied"))).toBe(true)
    })
})
