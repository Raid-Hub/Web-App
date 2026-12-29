import { describe, expect, test } from "bun:test"
import { InstanceFactory } from "~/test/factories"
import { RaidSummary } from "./RaidSummary"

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
})
