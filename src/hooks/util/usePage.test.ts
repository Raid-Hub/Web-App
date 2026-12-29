import { expect, test } from "bun:test"
import { parsePage } from "./usePage"

test("a page parameter that is not a positive whole number falls back to page 1", () => {
    for (const value of [null, "", "0", "-2", "1.5", "abc", "Infinity"]) {
        expect(parsePage(value)).toBe(1)
    }
    expect(parsePage("7")).toBe(7)
})
