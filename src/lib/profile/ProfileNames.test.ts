import { describe, expect, test } from "bun:test"
import { MAX_DISPLAY_NAME_LENGTH, zDisplayName, zVanity } from "./ProfileNames"

describe("zVanity", () => {
    test.each(["faq", "Admin", "../a b", "a-b", "newo.json", ""])(
        "refuses %p, which /<vanity> can never reach",
        vanity => {
            expect(zVanity.safeParse(vanity).success).toBe(false)
        }
    )

    test("lowercases a reachable name", () => {
        expect(zVanity.parse("Newo9010")).toBe("newo9010")
    })

    test("allows a name that only starts like a reserved one", () => {
        expect(zVanity.parse("faqs")).toBe("faqs")
    })
})

describe("zDisplayName", () => {
    test.each(["", "   ", "a".repeat(MAX_DISPLAY_NAME_LENGTH + 1)])("refuses %p", name => {
        expect(zDisplayName.safeParse(name).success).toBe(false)
    })

    test("trims surrounding space before storing", () => {
        expect(zDisplayName.parse("  Newo  ")).toBe("Newo")
    })
})
