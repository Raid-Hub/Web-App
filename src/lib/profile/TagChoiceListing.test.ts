import { describe, expect, test } from "bun:test"
import { InstanceFactory } from "~/test/factories"
import { RaidTags } from "./RaidTags"
import { TagChoiceListing } from "./TagChoiceListing"

const GOS = 7
const TRIO = 0b10
const listing = new TagChoiceListing(new RaidTags([3, 4]))

const clear = (instanceId: string, dateCompleted: string, overrides = {}) =>
    InstanceFactory.forPlayer({
        instanceId,
        activityId: GOS,
        playerCount: 3,
        flawless: false,
        fresh: false,
        dateStarted: dateCompleted,
        dateCompleted,
        ...overrides
    })

const early = clear("early", "2024-01-01T00:00:00Z")
const late = clear("late", "2024-06-01T00:00:00Z")

describe("TagChoiceListing.forRaids", () => {
    test("a tag with two qualifying clears is listed with both, the earliest first", () => {
        const [choice] = listing.forRaids([GOS], [late, early], {})

        expect(choice.candidates.map(c => c.instanceId)).toEqual(["early", "late"])
        expect(choice.first.instanceId).toBe("early")
        expect(choice.selected.instanceId).toBe("early")
        expect(choice.isOverridden).toBe(false)
        expect(choice.category).toBe(TRIO)
    })

    test("a tag with a single qualifying clear is listed and flagged, so the owner sees what the profile shows", () => {
        const [choice] = listing.forRaids([GOS], [early], {})

        expect(choice.selected.instanceId).toBe("early")
        expect(choice.candidates.map(c => c.instanceId)).toEqual(["early"])
        expect(choice.isOnlyClear).toBe(true)
    })

    test("a tag with several qualifying clears is not flagged as the only clear", () => {
        const [choice] = listing.forRaids([GOS], [early, late], {})

        expect(choice.isOnlyClear).toBe(false)
    })

    test("every tag the profile card shows is listed, including ones with a single clear", () => {
        const six = clear("six", "2024-02-01T00:00:00Z", { playerCount: 6, flawless: true })
        const rules = new RaidTags([3, 4])

        const listed = listing.forRaids([GOS], [early, late, six], {})

        expect(listed.map(c => [c.category, c.selected.instanceId])).toEqual(
            rules.select([early, late, six]).map(t => [t.category, t.activity.instanceId])
        )
        expect(listed.length).toBeGreaterThan(1)
    })

    test("a raid with no clears contributes no tags", () => {
        expect(listing.forRaids([GOS, 8], [early], {}).every(c => c.raidId === GOS)).toBe(true)
    })

    test("four complementary tags on one raid are all listed for the owner to choose from", () => {
        const vog = (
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

        const listed = listing.forRaids(
            [9],
            [
                vog("full-solo", { playerCount: 1, fresh: true }),
                vog("duo-flawless", { playerCount: 2, flawless: true, fresh: true }),
                vog("full-duo-master", { playerCount: 2, fresh: true, versionId: 4 }),
                vog("trio-flawless-master", {
                    playerCount: 3,
                    flawless: true,
                    fresh: true,
                    versionId: 4
                })
            ],
            {}
        )

        expect(listed.map(c => c.selected.instanceId)).toEqual([
            "full-solo",
            "duo-flawless",
            "full-duo-master",
            "trio-flawless-master"
        ])
    })

    test("a blacklisted clear is not offered, so the owner cannot pick a run the server would refuse", () => {
        const blacklisted = clear("bad", "2024-03-01T00:00:00Z", { isBlacklisted: true })

        const [choice] = listing.forRaids([GOS], [early, blacklisted], {})

        expect(choice.candidates.map(c => c.instanceId)).toEqual(["early"])
    })

    test("a chosen clear is reported as selected while the first clear stays the earliest", () => {
        const [choice] = listing.forRaids([GOS], [early, late], { [GOS]: { [TRIO]: "late" } })

        expect(choice.selected.instanceId).toBe("late")
        expect(choice.first.instanceId).toBe("early")
        expect(choice.isOverridden).toBe(true)
    })

    test("a stored choice for a clear that is gone reads as the first clear", () => {
        const [choice] = listing.forRaids([GOS], [early, late], { [GOS]: { [TRIO]: "deleted" } })

        expect(choice.selected.instanceId).toBe("early")
        expect(choice.isOverridden).toBe(false)
    })

    test("only the requested raids are listed, in the order given", () => {
        const other = [
            clear("a", "2024-10-01T00:00:00Z", { activityId: 8, playerCount: 1 }),
            clear("b", "2024-11-01T00:00:00Z", { activityId: 8, playerCount: 1 })
        ]

        const raids = listing.forRaids([8, GOS], [...other, early, late], {}).map(c => c.raidId)

        expect(raids).toContain(GOS)
        expect(raids[0]).toBe(8)
        expect(
            listing.forRaids([GOS], [...other, early, late], {}).every(c => c.raidId === GOS)
        ).toBe(true)
    })
})
