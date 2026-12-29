import { describe, expect, test } from "bun:test"
import { InstanceFactory } from "~/test/factories"
import {
    DEFAULT_DOT_ACTIVITY_FILTERS,
    matchesDotActivity,
    parseDotActivityFilters,
    type DotActivityFilters
} from "./DotActivityFilter"

const activity = InstanceFactory.forPlayer({
    instanceId: "123",
    dateCompleted: new Date(2025, 2, 10, 23, 30).toISOString(),
    fresh: true,
    player: { completed: true }
})

const matches = (filters: Partial<DotActivityFilters>, viewed = new Set<string>()) =>
    matchesDotActivity(activity, { ...DEFAULT_DOT_ACTIVITY_FILTERS, ...filters }, viewed)

describe("dot activity filters", () => {
    test("drops unrecognized stored values, so stale settings cannot empty the graph", () => {
        expect(
            parseDotActivityFilters('{"from":"2025-01-01","to":"soon","activityType":"x"}')
        ).toEqual({ ...DEFAULT_DOT_ACTIVITY_FILTERS, from: "2025-01-01" })
        expect(parseDotActivityFilters("invalid")).toEqual(DEFAULT_DOT_ACTIVITY_FILTERS)
    })

    test("compares the viewer's calendar day, so a late-night clear is not moved to another date", () => {
        expect(matches({ from: "2025-03-10", to: "2025-03-10" })).toBe(true)
        expect(matches({ from: "2025-03-11" })).toBe(false)
        expect(matches({ to: "2025-03-09" })).toBe(false)
    })

    test("hides viewed instances only when asked", () => {
        expect(matches({ hideViewed: true }, new Set(["123"]))).toBe(false)
        expect(matches({ hideViewed: false }, new Set(["123"]))).toBe(true)
    })

    test("separates checkpoint runs from full clears", () => {
        expect(matches({ activityType: "full" })).toBe(true)
        expect(matches({ activityType: "checkpoint" })).toBe(false)
        expect(
            matchesDotActivity(
                InstanceFactory.forPlayer({ fresh: false, player: { completed: true } }),
                { ...DEFAULT_DOT_ACTIVITY_FILTERS, activityType: "full" },
                new Set()
            )
        ).toBe(false)
    })
})
