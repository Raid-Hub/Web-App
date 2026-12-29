import { describe, expect, test } from "bun:test"
import { InstanceFactory } from "~/test/factories"
import { summarizeRaidActivities } from "./RaidSummary"

const raidIds = new Set([4])

describe("summarizeRaidActivities", () => {
    test("checkpoint clears do not count as full clears", () => {
        const stats = summarizeRaidActivities(
            [
                InstanceFactory.forPlayer({ activityId: 4, fresh: true }),
                InstanceFactory.forPlayer({ activityId: 4, fresh: false }),
                InstanceFactory.forPlayer({ activityId: 4, fresh: null })
            ],
            raidIds
        )

        expect(stats).toMatchObject({ clears: 3, fullClears: 1, checkpointClears: 1 })
    })

    test("only completed duo, trio, and flawless raids add to their totals", () => {
        const stats = summarizeRaidActivities(
            [
                InstanceFactory.forPlayer({
                    activityId: 4,
                    playerCount: 2,
                    flawless: true
                }),
                InstanceFactory.forPlayer({ activityId: 4, playerCount: 3, flawless: false }),
                InstanceFactory.forPlayer({
                    activityId: 4,
                    playerCount: 3,
                    player: { completed: false },
                    flawless: true
                }),
                InstanceFactory.forPlayer({ activityId: 99, playerCount: 2, flawless: true })
            ],
            raidIds
        )

        expect(stats).toMatchObject({ clears: 2, flawless: 1, duos: 1, trios: 1 })
    })

    test("the successful raid streak stops at the most recent failed raid", () => {
        const stats = summarizeRaidActivities(
            [
                InstanceFactory.forPlayer({
                    activityId: 4,
                    instanceId: "older-success",
                    dateStarted: "2024-01-01T00:00:00Z"
                }),
                InstanceFactory.forPlayer({
                    activityId: 4,
                    instanceId: "failure",
                    dateStarted: "2024-01-02T00:00:00Z",
                    player: { completed: false }
                }),
                InstanceFactory.forPlayer({
                    activityId: 4,
                    instanceId: "newer-success",
                    dateStarted: "2024-01-03T00:00:00Z"
                })
            ],
            raidIds
        )

        expect(stats.streak).toBe(1)
    })

    test("the successful raid streak counts all consecutive latest clears", () => {
        const stats = summarizeRaidActivities(
            [
                InstanceFactory.forPlayer({
                    activityId: 4,
                    instanceId: "old",
                    dateStarted: "2024-01-01T00:00:00Z"
                }),
                InstanceFactory.forPlayer({
                    activityId: 4,
                    instanceId: "new",
                    dateStarted: "2024-01-02T00:00:00Z"
                })
            ],
            raidIds
        )

        expect(stats.streak).toBe(2)
    })
})
