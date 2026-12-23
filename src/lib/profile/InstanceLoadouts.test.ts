import { describe, expect, test } from "bun:test"
import { InstanceLoadouts } from "./InstanceLoadouts"

const LINK = "https://dim.gg/4j5nz4q"

describe("InstanceLoadouts.parse", () => {
    test("a profile with no stored loadouts reads as empty", () => {
        expect(InstanceLoadouts.parse(null)).toEqual({})
    })

    test("a stored loadout comes back keyed by instance id", () => {
        expect(
            InstanceLoadouts.parse(JSON.stringify({ "12345": { url: LINK, note: "Trio" } }))
        ).toEqual({ "12345": { url: LINK, note: "Trio" } })
    })

    test.each(["", "{not json", "[]", '{"12345":"x"}', '{"abc":{"url":"https://dim.gg/4j5nz4q"}}'])(
        "a stored value of %p reads as empty instead of breaking a public page",
        stored => {
            expect(InstanceLoadouts.parse(stored)).toEqual({})
        }
    )

    test("entries in the earlier raid and tag shape are dropped, so a raid id is never read as an instance", () => {
        const old = JSON.stringify({ "7": { "2": { url: LINK } } })

        expect(InstanceLoadouts.parse(old)).toEqual({})
    })

    test("an entry with an unchecked link is dropped without losing its neighbors", () => {
        const stored = JSON.stringify({
            "1": { url: "javascript:alert(1)" },
            "2": { url: "https://dim.gg@evil.com/4j5nz4q" },
            "3": { url: LINK }
        })

        expect(InstanceLoadouts.parse(stored)).toEqual({ "3": { url: LINK } })
    })

    test("a stored note with hidden characters is dropped but the checked link stays", () => {
        const stored = JSON.stringify({ "1": { url: LINK, note: "a\u202Eb" } })

        expect(InstanceLoadouts.parse(stored)).toEqual({ "1": { url: LINK } })
    })
})

describe("InstanceLoadouts.serializeWith", () => {
    test("a change to one instance keeps the others", () => {
        const next = InstanceLoadouts.serializeWith(
            { "1": { url: LINK } },
            { instanceId: "2", loadout: { url: LINK, note: "Duo" } }
        )

        expect(InstanceLoadouts.parse(next)).toEqual({
            "1": { url: LINK },
            "2": { url: LINK, note: "Duo" }
        })
    })

    test("clearing the only loadout returns null so the column resets", () => {
        expect(
            InstanceLoadouts.serializeWith(
                { "1": { url: LINK } },
                { instanceId: "1", loadout: null }
            )
        ).toBeNull()
    })
})

describe("InstanceLoadouts.normalizeNote", () => {
    test("a blank note means no note, not an invalid one", () => {
        expect(InstanceLoadouts.normalizeNote("   ")).toBeUndefined()
        expect(InstanceLoadouts.normalizeNote(undefined)).toBeUndefined()
    })

    test("a note of exactly the cap is kept and one more is refused", () => {
        expect(InstanceLoadouts.normalizeNote("x".repeat(140))).toBe("x".repeat(140))
        expect(InstanceLoadouts.normalizeNote("x".repeat(141))).toBeNull()
    })
})
