import { describe, expect, test } from "bun:test"
import { shouldSkipServerRequestError } from "./instrumentation"

describe("shouldSkipServerRequestError", () => {
    test("skips the error Next throws for a client's malformed router state header", () => {
        const error = new Error("The router state header was sent but could not be parsed.")

        expect(shouldSkipServerRequestError(error)).toBe(true)
    })

    test("reports other server request errors", () => {
        expect(shouldSkipServerRequestError(new Error("database is locked"))).toBe(false)
    })
})
