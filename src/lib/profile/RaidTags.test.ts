import { describe, expect, test } from "bun:test"
import {
    PANTHEON_V2_CALUS_VERSION_ID,
    PANTHEON_V2_INSURRECTION_VERSION_ID,
    PANTHEON_V2_MORGETH_VERSION_ID
} from "~/lib/manifest/pantheon"
import { InstanceFactory } from "~/test/factories"
import { RaidTags } from "./RaidTags"

const startedAt = (dateStarted: string, activityId = 4) =>
    InstanceFactory.forPlayer({ dateStarted, activityId })

describe("RaidTags.isEligible", () => {
    test("a clear during the shattershafts event week is excluded from tags", () => {
        expect(RaidTags.isEligible(startedAt("2026-01-29T12:00:00Z"))).toBe(false)
    })

    test("clears just before and just after the shattershafts event stay eligible", () => {
        expect(RaidTags.isEligible(startedAt("2026-01-27T16:59:59Z"))).toBe(true)
        expect(RaidTags.isEligible(startedAt("2026-02-03T17:00:01Z"))).toBe(true)
    })

    test("a Vault of Glass clear during the shattershafts week keeps its tag", () => {
        expect(RaidTags.isEligible(startedAt("2026-01-28T02:31:00Z", 9))).toBe(true)
    })

    test("a clear in each raid the shattershafts made easier is excluded", () => {
        for (const activityId of [4, 10, 12, 13, 15]) {
            expect(RaidTags.isEligible(startedAt("2026-01-29T12:00:00Z", activityId))).toBe(false)
        }
    })

    test("a clear during the quickfang event week is excluded from tags in every raid", () => {
        expect(RaidTags.isEligible(startedAt("2025-09-18T12:00:00Z", 9))).toBe(false)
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

    const vogClear = (
        instanceId: string,
        overrides: {
            playerCount: number
            fresh?: boolean
            flawless?: boolean
            versionId?: number
        }
    ) =>
        InstanceFactory.forPlayer({
            instanceId,
            activityId: 9,
            dateStarted: "2025-06-01T00:00:00Z",
            dateCompleted: "2025-06-01T01:00:00Z",
            fresh: false,
            flawless: false,
            versionId: 1,
            ...overrides
        })

    test("four complementary Vault of Glass tags are all kept, lowest player count first", () => {
        const tags = rules.select([
            vogClear("trio-flawless-master", {
                playerCount: 3,
                flawless: true,
                fresh: true,
                versionId: 4
            }),
            vogClear("full-duo-master", { playerCount: 2, fresh: true, versionId: 4 }),
            vogClear("duo-flawless", { playerCount: 2, flawless: true, fresh: true }),
            vogClear("full-solo", { playerCount: 1, fresh: true })
        ])

        expect(tags.map(t => t.activity.instanceId)).toEqual([
            "full-solo",
            "duo-flawless",
            "full-duo-master",
            "trio-flawless-master"
        ])
        expect(tags).toHaveLength(RaidTags.MAX_TAGS)
    })

    test("a Salvation's Edge full duo keeps the trio flawless master as the fourth tag", () => {
        const clear = (
            instanceId: string,
            overrides: {
                playerCount: number
                fresh?: boolean
                flawless?: boolean
                versionId?: number
            }
        ) =>
            InstanceFactory.forPlayer({
                instanceId,
                activityId: 14,
                dateStarted: "2025-06-01T00:00:00Z",
                dateCompleted: "2025-06-01T01:00:00Z",
                fresh: false,
                flawless: false,
                versionId: 1,
                ...overrides
            })

        const tags = rules.select([
            clear("solo-witness", { playerCount: 1 }),
            clear("duo-master-witness", { playerCount: 2, versionId: 4 }),
            clear("trio-flawless-master", {
                playerCount: 3,
                flawless: true,
                fresh: true,
                versionId: 4
            }),
            clear("full-duo", { playerCount: 2, fresh: true })
        ])

        expect(tags.map(t => t.activity.instanceId)).toEqual([
            "solo-witness",
            "full-duo",
            "duo-master-witness",
            "trio-flawless-master"
        ])
    })

    test("a fifth covering tag is dropped after the four highest-priority tags", () => {
        const tags = rules.select([
            vogClear("trio-flawless-master", {
                playerCount: 3,
                flawless: true,
                fresh: true,
                versionId: 4
            }),
            vogClear("full-duo-master", { playerCount: 2, fresh: true, versionId: 4 }),
            vogClear("duo-flawless", { playerCount: 2, flawless: true, fresh: true }),
            vogClear("solo-master", { playerCount: 1, versionId: 4 }),
            vogClear("full-solo", { playerCount: 1, fresh: true })
        ])

        expect(tags.map(t => t.activity.instanceId)).toEqual([
            "full-solo",
            "solo-master",
            "duo-flawless",
            "full-duo-master"
        ])
        expect(tags.map(t => t.activity.instanceId)).not.toContain("trio-flawless-master")
    })

    test("three earned tags stay at three when a fourth clear does not cover a new shape", () => {
        const tags = rules.select([
            vogClear("full-solo", { playerCount: 1, fresh: true }),
            vogClear("duo-flawless", { playerCount: 2, flawless: true, fresh: true }),
            vogClear("trio-flawless-master", {
                playerCount: 3,
                flawless: true,
                fresh: true,
                versionId: 4
            })
        ])

        expect(tags.map(t => t.activity.instanceId)).toEqual([
            "full-solo",
            "duo-flawless",
            "trio-flawless-master"
        ])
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

    test("a solo fresh Master Vault of Glass clear is legal from the first solo clear until 9.7.0, and again from 2026-11-28", () => {
        const master = (dateCompleted: string) =>
            InstanceFactory.forPlayer({
                activityId: 9,
                versionId: 3,
                playerCount: 1,
                fresh: true,
                flawless: false,
                dateCompleted
            })
        expect(illegal(master("2025-10-06T23:59:59Z"))).toBe(true)
        expect(illegal(master("2025-10-07T00:00:00Z"))).toBe(false)
        expect(illegal(master("2026-06-09T16:59:59Z"))).toBe(false)
        expect(illegal(master("2026-06-09T17:00:00Z"))).toBe(true)
        expect(illegal(master("2026-11-27T23:59:59Z"))).toBe(true)
        expect(illegal(master("2026-11-28T00:00:00Z"))).toBe(false)
    })

    test("a solo fresh standard Vault of Glass clear is illegal before 2024-07-14", () => {
        expect(illegal(clear(9, 1, "2024-07-13T23:59:59Z"))).toBe(true)
        expect(illegal(clear(9, 1, "2024-07-14T00:00:00Z"))).toBe(false)
    })

    test("a duo full Pantheon 2 clear is legal for Calus Resplendent and illegal for Morgeth Surpassing and Insurrection Prime Revolutionary", () => {
        const duo = (versionId: number, fresh: boolean) =>
            InstanceFactory.forPlayer({
                activityId: 102,
                versionId,
                playerCount: 2,
                fresh,
                flawless: false,
                dateCompleted: "2026-10-01T00:00:00Z"
            })
        expect(illegal(duo(PANTHEON_V2_CALUS_VERSION_ID, true))).toBe(false)
        expect(illegal(duo(PANTHEON_V2_MORGETH_VERSION_ID, true))).toBe(true)
        expect(illegal(duo(PANTHEON_V2_INSURRECTION_VERSION_ID, true))).toBe(true)
        expect(illegal(duo(PANTHEON_V2_INSURRECTION_VERSION_ID, false))).toBe(false)
    })

    test("a solo Pantheon 2 clear stays illegal for every boss", () => {
        for (const versionId of [
            PANTHEON_V2_CALUS_VERSION_ID,
            PANTHEON_V2_MORGETH_VERSION_ID,
            PANTHEON_V2_INSURRECTION_VERSION_ID
        ]) {
            const solo = InstanceFactory.forPlayer({
                activityId: 102,
                versionId,
                playerCount: 1,
                fresh: true,
                flawless: false,
                dateCompleted: "2026-10-01T00:00:00Z"
            })
            expect(illegal(solo)).toBe(true)
        }
    })
})

describe("RaidTags.isBest", () => {
    const MASTER = 4
    const diamond = (activityId: number, overrides: object) => {
        const clear = InstanceFactory.forPlayer({ activityId, fresh: true, ...overrides })
        return RaidTags.isBest(clear, rules.weight(clear))
    }

    test("a Salvation's Edge flawless master needs three or fewer players for the diamond", () => {
        const flawlessMaster = { versionId: MASTER, flawless: true }

        expect(diamond(14, { ...flawlessMaster, playerCount: 6 })).toBe(false)
        expect(diamond(14, { ...flawlessMaster, playerCount: 3 })).toBe(true)
        expect(diamond(14, { ...flawlessMaster, playerCount: 2 })).toBe(true)
    })

    test("a Salvation's Edge duo master checkpoint keeps the diamond", () => {
        expect(
            diamond(14, { versionId: MASTER, playerCount: 2, fresh: false, flawless: false })
        ).toBe(true)
    })

    test("only a solo flawless on master earns the Root of Nightmares diamond", () => {
        expect(diamond(12, { playerCount: 1, flawless: true })).toBe(false)
        expect(diamond(12, { versionId: MASTER, playerCount: 2, flawless: true })).toBe(false)
        expect(diamond(12, { versionId: MASTER, playerCount: 1, flawless: true })).toBe(true)
    })
})
