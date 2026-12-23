import { describe, expect, test } from "bun:test"
import { RaidTagLoadouts } from "./RaidTagLoadouts"

const LINK = "https://dim.gg/4j5nz4q"

describe("RaidTagLoadouts.parse", () => {
    test("a profile with no stored loadouts reads as empty", () => {
        expect(RaidTagLoadouts.parse(null)).toEqual({})
    })

    test("a stored loadout comes back keyed by raid and tag category", () => {
        expect(
            RaidTagLoadouts.parse(JSON.stringify({ "7": { "2": { url: LINK, note: "Trio" } } }))
        ).toEqual({ "7": { "2": { url: LINK, note: "Trio" } } })
    })

    test.each([
        "",
        "{not json",
        "[]",
        '{"7":"x"}',
        '{"raid":{"2":{"url":"https://dim.gg/4j5nz4q"}}}'
    ])("a stored value of %p reads as empty instead of breaking a public profile", stored => {
        expect(RaidTagLoadouts.parse(stored)).toEqual({})
    })

    test("an entry with an unchecked link is dropped without losing its neighbors", () => {
        const stored = JSON.stringify({
            "7": {
                "2": { url: "javascript:alert(1)" },
                "10": { url: "https://dim.gg@evil.com/4j5nz4q" },
                "42": { url: LINK }
            }
        })

        expect(RaidTagLoadouts.parse(stored)).toEqual({ "7": { "42": { url: LINK } } })
    })

    test("a stored note with hidden characters is dropped but the checked link stays", () => {
        const stored = JSON.stringify({ "7": { "2": { url: LINK, note: "a\u202Eb" } } })

        expect(RaidTagLoadouts.parse(stored)).toEqual({ "7": { "2": { url: LINK } } })
    })
})

describe("RaidTagLoadouts.serializeWith", () => {
    test("a change to one tag keeps the other raids and tags", () => {
        const next = RaidTagLoadouts.serializeWith(
            { "7": { "2": { url: LINK } }, "8": { "42": { url: LINK } } },
            { raidId: 7, category: 10, loadout: { url: LINK, note: "Duo" } }
        )

        expect(RaidTagLoadouts.parse(next)).toEqual({
            "7": { "2": { url: LINK }, "10": { url: LINK, note: "Duo" } },
            "8": { "42": { url: LINK } }
        })
    })

    test("clearing the only loadout returns null so the column resets", () => {
        expect(
            RaidTagLoadouts.serializeWith(
                { "7": { "2": { url: LINK } } },
                { raidId: 7, category: 2, loadout: null }
            )
        ).toBeNull()
    })
})

describe("RaidTagLoadouts.normalizeNote", () => {
    test("a blank note means no note, not an invalid one", () => {
        expect(RaidTagLoadouts.normalizeNote("   ")).toBeUndefined()
        expect(RaidTagLoadouts.normalizeNote(undefined)).toBeUndefined()
    })

    test("a note of exactly the cap is kept and one more is refused", () => {
        expect(RaidTagLoadouts.normalizeNote("x".repeat(140))).toBe("x".repeat(140))
        expect(RaidTagLoadouts.normalizeNote("x".repeat(141))).toBeNull()
    })
})
