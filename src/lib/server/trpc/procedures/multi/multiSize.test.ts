import { describe, expect, test } from "bun:test"
import { assertValidMultiSize } from "./multiSize"

describe("assertValidMultiSize", () => {
    test("accepts a call that removes one instance and adds another to a two-instance multi", () => {
        expect(() =>
            assertValidMultiSize({
                currentSize: 2,
                remove: ["4611686018467000001"],
                add: ["4611686018467000002"]
            })
        ).not.toThrow()
    })

    test("accepts a swap on a full multi", () => {
        expect(() =>
            assertValidMultiSize({
                currentSize: 50,
                remove: ["4611686018467000001"],
                add: ["4611686018467000002"]
            })
        ).not.toThrow()
    })

    test("rejects removing from a two-instance multi with no replacement, naming the minimum", () => {
        expect(() =>
            assertValidMultiSize({ currentSize: 2, remove: ["4611686018467000001"] })
        ).toThrow(/at least 2 instances/)
    })

    test("rejects a call whose combined result is below the minimum", () => {
        expect(() =>
            assertValidMultiSize({
                currentSize: 3,
                remove: ["4611686018467000001", "4611686018467000002"]
            })
        ).toThrow(/at least 2 instances/)
    })

    test("rejects a call whose combined result is above the maximum, naming the maximum", () => {
        expect(() =>
            assertValidMultiSize({
                currentSize: 50,
                add: ["4611686018467000001"]
            })
        ).toThrow(/more than 50 instances/)
    })
})
