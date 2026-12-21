import { describe, expect, test } from "bun:test"
import { formattedNumber, truncatedNumber } from "./formatting"

describe("formattedNumber", () => {
    test("groups digits by the given locale, not the runtime default", () => {
        expect(formattedNumber(1234567.891, "en-US")).toBe("1,234,567.89")
        expect(formattedNumber(1234567.891, "de-DE")).toBe("1.234.567,89")
    })

    test("zero places rounds to a whole number without a trailing separator", () => {
        expect(formattedNumber(2.5, "en-US", 0)).toBe("3")
        expect(formattedNumber(1999.4, "en-US", 0)).toBe("1,999")
    })

    test("keeps three places for contest scores and drops trailing zeros", () => {
        expect(formattedNumber(12.3456, "en-US", 3)).toBe("12.346")
        expect(formattedNumber(12, "en-US", 3)).toBe("12")
    })
})

describe("truncatedNumber", () => {
    test("stays exact below 100,000 so ranks are not shortened early", () => {
        expect(truncatedNumber(99999, "en-US")).toBe("99,999")
    })

    test("floors to thousands and millions instead of rounding up", () => {
        expect(truncatedNumber(100000, "en-US")).toBe("100k")
        expect(truncatedNumber(999999, "en-US")).toBe("999k")
        expect(truncatedNumber(1000000, "en-US")).toBe("1M")
        expect(truncatedNumber(2500000, "en-US")).toBe("2M")
    })
})
