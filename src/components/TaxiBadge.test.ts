import { describe, expect, test } from "bun:test"
import { isTaxiMark } from "./TaxiBadge"

describe("isTaxiMark", () => {
    test("a missing isTaxi is not treated as an approved taxi, so a stale API response does not show the mark", () => {
        expect(isTaxiMark(undefined)).toBe(false)
        expect(isTaxiMark(null)).toBe(false)
    })

    test("isTaxi true is an approved taxi, so the profile mark can show", () => {
        expect(isTaxiMark(true)).toBe(true)
    })

    test("isTaxi false is not an approved taxi, so a regular player stays unmarked", () => {
        expect(isTaxiMark(false)).toBe(false)
    })
})
