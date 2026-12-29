import { describe, expect, test } from "bun:test"
import { InstanceFactory } from "~/test/factories"
import { RaidSummary } from "./RaidSummary"

const raidIds = new Set([4])

const raid = (overrides: Parameters<typeof InstanceFactory.forPlayer>[0] = {}) =>
    InstanceFactory.forPlayer({ activityId: 4, ...overrides })

describe("RaidSummary", () => {
    test("a clear of unknown freshness is counted as neither full nor checkpoint", () => {
        const breakdown = RaidSummary.clearBreakdown([
            raid({ fresh: true }),
            raid({ fresh: false }),
            raid({ fresh: null }),
            raid({ fresh: true, player: { completed: false } })
        ])

        expect(breakdown).toEqual({ clears: 3, full: 1, checkpoint: 1, unknown: 1 })
    })

    test("unfinished, blacklisted and non-raid instances do not add to the totals", () => {
        const totals = RaidSummary.totals(
            [
                raid({ playerCount: 2, flawless: true }),
                raid({ playerCount: 3 }),
                raid({ playerCount: 3, flawless: true, player: { completed: false } }),
                raid({ playerCount: 2, flawless: true, isBlacklisted: true }),
                raid({ activityId: 99, playerCount: 2, flawless: true })
            ],
            raidIds
        )

        expect(totals).toMatchObject({ flawless: 1, duo: 1, trio: 1 })
    })

    test("the streak stops at the most recent raid not completed, whatever the input order", () => {
        const totals = RaidSummary.totals(
            [
                raid({ dateCompleted: "2024-01-01T00:00:00Z" }),
                raid({ dateCompleted: "2024-01-03T00:00:00Z" }),
                raid({ dateCompleted: "2024-01-02T00:00:00Z", player: { completed: false } }),
                raid({ dateCompleted: "2024-01-04T00:00:00Z" })
            ],
            raidIds
        )

        expect(totals.streak).toBe(2)
    })
})
