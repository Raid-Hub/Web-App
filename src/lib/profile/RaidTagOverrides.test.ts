import { describe, expect, test } from "bun:test"
import { RaidTagOverrides } from "./RaidTagOverrides"

describe("RaidTagOverrides.parse", () => {
    test("a profile with no stored choices reads as empty", () => {
        expect(RaidTagOverrides.parse(null)).toEqual({})
    })

    test("stored choices come back keyed by raid, tag category and instance id", () => {
        expect(RaidTagOverrides.parse('{"7":{"2":"1002"}}')).toEqual({ "7": { "2": "1002" } })
    })

    test.each([
        "",
        "{not json",
        "[]",
        '{"7":"1002"}',
        '{"7":{"2":1002}}',
        '{"raid":{"2":"1002"}}',
        '{"7":{"2":"abc"}}'
    ])("a stored value of %p reads as empty instead of breaking a public profile", stored => {
        expect(RaidTagOverrides.parse(stored)).toEqual({})
    })
})

describe("RaidTagOverrides.serializeWith", () => {
    test("a change to one tag keeps the other raids and tags", () => {
        const next = RaidTagOverrides.serializeWith(
            { "7": { "2": "1002" }, "8": { "42": "55" } },
            { raidId: 7, category: 10, instanceId: "3001" }
        )

        expect(RaidTagOverrides.parse(next)).toEqual({
            "7": { "2": "1002", "10": "3001" },
            "8": { "42": "55" }
        })
    })

    test("clearing the only choice returns null so the column resets", () => {
        expect(
            RaidTagOverrides.serializeWith(
                { "7": { "2": "1002" } },
                { raidId: 7, category: 2, instanceId: null }
            )
        ).toBeNull()
    })

    test("clearing a tag that was never chosen changes nothing", () => {
        const next = RaidTagOverrides.serializeWith(
            { "7": { "2": "1002" } },
            { raidId: 8, category: 2, instanceId: null }
        )

        expect(RaidTagOverrides.parse(next)).toEqual({ "7": { "2": "1002" } })
    })
})
