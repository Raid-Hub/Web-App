import { describe, expect, test } from "bun:test"
import { PANTHEON_V2_CALUS_VERSION_ID } from "~/lib/manifest/pantheon"
import { InstanceFactory } from "~/test/factories"
import { RaidTags } from "./RaidTags"

const startedAt = (dateStarted: string) => InstanceFactory.forPlayer({ dateStarted })

describe("RaidTags.isEligible", () => {
    test("a clear during the shattershafts event week is excluded from tags", () => {
        expect(RaidTags.isEligible(startedAt("2026-01-29T12:00:00Z"))).toBe(false)
    })

    test("clears just before and just after the shattershafts event stay eligible", () => {
        expect(RaidTags.isEligible(startedAt("2026-01-27T16:59:59Z"))).toBe(true)
        expect(RaidTags.isEligible(startedAt("2026-02-03T17:00:01Z"))).toBe(true)
    })

    test("a clear during the quickfang event week is excluded from tags", () => {
        expect(RaidTags.isEligible(startedAt("2025-09-18T12:00:00Z"))).toBe(false)
    })
})

const rules = new RaidTags([3, 4])

const trio = (instanceId: string, dateCompleted: string, overrides = {}) =>
    InstanceFactory.forPlayer({
        instanceId,
        activityId: 7,
        playerCount: 3,
        flawless: false,
        fresh: false,
        dateCompleted,
        ...overrides
    })

const TRIO = 0b10

describe("RaidTags.select", () => {
    const early = trio("early", "2024-01-01T00:00:00Z")
    const late = trio("late", "2024-06-01T00:00:00Z")

    test("without a choice the earliest clear is picked, as before choices existed", () => {
        const [tag] = rules.select([late, early])

        expect(tag?.activity.instanceId).toBe("early")
        expect(tag?.isOverridden).toBe(false)
    })

    test("a chosen clear of the same tag replaces the automatic pick", () => {
        const tags = rules.select([early, late], { [TRIO]: "late" })

        expect(tags.map(t => t.activity.instanceId)).toEqual(["late"])
        expect(tags[0]?.isOverridden).toBe(true)
    })

    test("a choice for a clear that is gone falls back to the automatic pick", () => {
        const tags = rules.select([early, late], { [TRIO]: "deleted" })

        expect(tags.map(t => t.activity.instanceId)).toEqual(["early"])
        expect(tags[0]?.isOverridden).toBe(false)
    })

    test("a chosen clear that was blacklisted since falls back instead of linking to it", () => {
        const blacklisted = trio("late", "2024-06-01T00:00:00Z", { isBlacklisted: true })

        const tags = rules.select([early, blacklisted], { [TRIO]: "late" })

        expect(tags.map(t => t.activity.instanceId)).toEqual(["early"])
    })

    test("a clear of a heavier tag cannot be chosen for a lighter one", () => {
        const flawlessSixPlayer = trio("flawless", "2024-06-01T00:00:00Z", {
            playerCount: 6,
            flawless: true
        })

        const tags = rules.select([early, flawlessSixPlayer], { [TRIO]: "flawless" })

        expect(tags.map(t => t.activity.instanceId)).toEqual(["early", "flawless"])
        expect(tags[0]?.isOverridden).toBe(false)
    })

    test("a choice for a different tag does not change this one", () => {
        const tags = rules.select([early, late], { [0b1010]: "late" })

        expect(tags.map(t => t.activity.instanceId)).toEqual(["early"])
    })
})

describe("RaidTags.candidates", () => {
    test("lists every clear carrying the tag, automatic pick first, and nothing of another tag", () => {
        const early = trio("early", "2024-01-01T00:00:00Z")
        const late = trio("late", "2024-06-01T00:00:00Z")
        const duo = trio("duo", "2024-02-01T00:00:00Z", { playerCount: 2 })

        expect(rules.candidates([late, duo, early], TRIO).map(a => a.instanceId)).toEqual([
            "early",
            "late"
        ])
    })
})

describe("RaidTags.isIllegal", () => {
    const clear = (activityId: number, playerCount: number, dateCompleted: string) =>
        InstanceFactory.forPlayer({
            activityId,
            playerCount,
            fresh: true,
            flawless: false,
            dateCompleted
        })
    const checkpoint = (activityId: number, playerCount: number, dateCompleted: string) =>
        InstanceFactory.forPlayer({
            activityId,
            playerCount,
            fresh: false,
            flawless: false,
            dateCompleted
        })
    const illegal = (instance: ReturnType<typeof clear>) =>
        RaidTags.isIllegal(instance, rules.weight(instance))

    test("a duo fresh Garden of Salvation clear is legal from the first duo encounter clip and not before", () => {
        const before = clear(7, 2, "2026-09-21T09:34:59Z")
        const after = clear(7, 2, "2026-09-28T18:44:24Z")
        expect(RaidTags.isIllegal(before, rules.weight(before))).toBe(true)
        expect(RaidTags.isIllegal(after, rules.weight(after))).toBe(false)
    })

    test("a duo flawless Garden of Salvation clear is still illegal", () => {
        const flawless = InstanceFactory.forPlayer({
            activityId: 7,
            playerCount: 2,
            fresh: true,
            flawless: true,
            dateCompleted: "2026-10-01T00:00:00Z"
        })
        expect(RaidTags.isIllegal(flawless, rules.weight(flawless))).toBe(true)
    })

    test("a solo fresh Vault of Glass clear is illegal only between patch 9.7.0 and 2026-11-28", () => {
        expect(illegal(clear(9, 1, "2026-06-09T16:59:59Z"))).toBe(false)
        expect(illegal(clear(9, 1, "2026-06-09T17:00:00Z"))).toBe(true)
        expect(illegal(clear(9, 1, "2026-11-27T23:59:59Z"))).toBe(true)
        expect(illegal(clear(9, 1, "2026-11-28T00:00:00Z"))).toBe(false)
    })

    test("a solo King's Fall checkpoint is legal only after the 9.7.0 reset, and a solo fresh one never", () => {
        expect(illegal(checkpoint(11, 1, "2026-06-01T00:00:00Z"))).toBe(true)
        expect(illegal(checkpoint(11, 1, "2026-06-10T00:00:00Z"))).toBe(false)
        expect(illegal(clear(11, 1, "2026-06-10T00:00:00Z"))).toBe(true)
    })

    test("a duo Vow of the Disciple checkpoint is legal after the reset and a duo fresh one is not", () => {
        expect(illegal(checkpoint(10, 2, "2026-06-10T00:00:00Z"))).toBe(false)
        expect(illegal(clear(10, 2, "2026-06-10T00:00:00Z"))).toBe(true)
    })

    test("a solo Scourge of the Past or Crown of Sorrow checkpoint is legal after the reset", () => {
        for (const raid of [5, 6]) {
            expect(illegal(checkpoint(raid, 1, "2026-05-01T00:00:00Z"))).toBe(true)
            expect(illegal(checkpoint(raid, 1, "2026-06-10T00:00:00Z"))).toBe(false)
            expect(illegal(clear(raid, 1, "2026-06-10T00:00:00Z"))).toBe(true)
        }
    })

    test("a duo Crota's End checkpoint is legal after the reset and a solo fresh one is not", () => {
        expect(illegal(checkpoint(13, 2, "2026-05-01T00:00:00Z"))).toBe(true)
        expect(illegal(checkpoint(13, 2, "2026-06-10T00:00:00Z"))).toBe(false)
        expect(illegal(clear(13, 1, "2026-06-10T00:00:00Z"))).toBe(true)
    })

    test("a duo flawless Last Wish clear is legal after the reset and not before", () => {
        const flawless = (dateCompleted: string) =>
            InstanceFactory.forPlayer({
                activityId: 4,
                playerCount: 2,
                fresh: true,
                flawless: true,
                dateCompleted
            })
        expect(illegal(flawless("2026-06-01T00:00:00Z"))).toBe(true)
        expect(illegal(flawless("2026-06-10T00:00:00Z"))).toBe(false)
    })

    test("a solo Pantheon 2 checkpoint is legal after the reset and a solo fresh one is not", () => {
        const calus = (fresh: boolean, dateCompleted: string) =>
            InstanceFactory.forPlayer({
                activityId: 102,
                versionId: PANTHEON_V2_CALUS_VERSION_ID,
                playerCount: 1,
                fresh,
                flawless: false,
                dateCompleted
            })
        expect(illegal(calus(false, "2026-06-01T00:00:00Z"))).toBe(true)
        expect(illegal(calus(false, "2026-06-10T00:00:00Z"))).toBe(false)
        expect(illegal(calus(true, "2026-06-10T00:00:00Z"))).toBe(true)
    })
})
