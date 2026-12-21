import { describe, expect, test } from "bun:test"
import { median } from "./math"

describe("median", () => {
    test("an even-length list averages the two middle values", () => {
        expect(median([1, 2, 10, 20])).toBe(6)
    })

    test("an odd-length list returns the middle value", () => {
        expect(median([1, 5, 9])).toBe(5)
    })
})
