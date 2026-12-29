import { describe, expect, test } from "bun:test"
import type { RaidHubInstanceExtended } from "~/services/raidhub/types"
import { InstanceFactory } from "~/test/factories"
import {
    DEFAULT_DOT_ACTIVITY_FILTERS,
    matchesDotActivity,
    parseDotActivityFilters,
    type DotActivityFilters
} from "./DotActivityFilter"

const activity = InstanceFactory.forPlayer({
    instanceId: "123",
    dateCompleted: "2025-03-10T12:00:00.000Z",
    fresh: true,
    player: { completed: true }
})

const team = (membershipId: string, name: string, classHash: number) =>
    ({
        players: [
            {
                playerInfo: {
                    membershipId,
                    displayName: name,
                    bungieGlobalDisplayName: name,
                    bungieGlobalDisplayNameCode: "1234"
                },
                characters: [{ classHash }],
                isExcludedTaxi: false
            }
        ]
    }) as unknown as RaidHubInstanceExtended

const matches = (filters: Partial<DotActivityFilters>, viewed = new Set<string>()) =>
    matchesDotActivity(
        activity,
        new Map([["123", team("456", "Test Guardian", 3655393761)]]),
        { ...DEFAULT_DOT_ACTIVITY_FILTERS, ...filters },
        viewed
    )

describe("matchesDotActivity", () => {
    test("restores recognized filter values and defaults invalid values, so stale settings stay safe", () => {
        expect(
            parseDotActivityFilters(
                '{"player":"guardian","characterClass":"hunter","from":"2025-01-01","hideViewed":true}'
            )
        ).toEqual({
            ...DEFAULT_DOT_ACTIVITY_FILTERS,
            player: "guardian",
            characterClass: "hunter",
            from: "2025-01-01",
            hideViewed: true
        })
        expect(parseDotActivityFilters("invalid")).toEqual(DEFAULT_DOT_ACTIVITY_FILTERS)
    })

    test("filters by player ID and display name, so unrelated fireteams are excluded", () => {
        expect(matches({ player: "456" })).toBe(true)
        expect(matches({ player: "test guardian" })).toBe(true)
        expect(matches({ player: "someone else" })).toBe(false)
    })

    test("filters by character class, so a clear with no matching class is excluded", () => {
        expect(matches({ characterClass: "titan" })).toBe(true)
        expect(matches({ characterClass: "warlock" })).toBe(false)
    })

    test("combines player and character selections, so a class match cannot bypass the player filter", () => {
        expect(matches({ player: "someone else", characterClass: "titan" })).toBe(false)
    })

    test("keeps activity dates inside the selected inclusive range", () => {
        expect(matches({ from: "2025-03-10", to: "2025-03-10" })).toBe(true)
        expect(matches({ from: "2025-03-11" })).toBe(false)
        expect(matches({ to: "2025-03-09" })).toBe(false)
    })

    test("hides checkpoint attempts and viewed instances only when those filters are selected", () => {
        expect(matches({ activityType: "checkpoint" })).toBe(false)
        expect(matches({ hideViewed: true }, new Set(["123"]))).toBe(false)
        expect(matches({ hideViewed: false }, new Set(["123"]))).toBe(true)
    })

    test("shows unresolved PGCRs while player or character details load, so matches are not hidden early", () => {
        expect(
            matchesDotActivity(
                activity,
                new Map(),
                { ...DEFAULT_DOT_ACTIVITY_FILTERS, player: "guardian" },
                new Set()
            )
        ).toBe(true)
    })

    test("full-clear filtering excludes checkpoint clears and unsuccessful attempts", () => {
        expect(matches({ activityType: "full" })).toBe(true)
        expect(
            matchesDotActivity(
                InstanceFactory.forPlayer({ fresh: false, player: { completed: true } }),
                new Map(),
                { ...DEFAULT_DOT_ACTIVITY_FILTERS, activityType: "full" },
                new Set()
            )
        ).toBe(false)
    })
})
