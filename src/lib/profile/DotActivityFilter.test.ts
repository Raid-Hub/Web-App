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
        expect(parseDotActivityFilters('{"from":"2025-01-01","to":"soon","runType":"x"}')).toEqual({
            ...DEFAULT_DOT_ACTIVITY_FILTERS,
            from: "2025-01-01"
        })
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
        expect(matches({ runType: "full" })).toBe(true)
        expect(matches({ runType: "checkpoint" })).toBe(false)
        expect(
            matchesDotActivity(
                InstanceFactory.forPlayer({ fresh: false, player: { completed: true } }),
                { ...DEFAULT_DOT_ACTIVITY_FILTERS, runType: "full" },
                new Set()
            )
        ).toBe(false)
    })

    test("hides only short fails by default, so no clear disappears and every fail can be shown", () => {
        const run = (completed: boolean, duration: number, playerCount: number) =>
            InstanceFactory.forPlayer({ duration, playerCount, player: { completed } })
        const shown = (instance: ReturnType<typeof run>, filters = DEFAULT_DOT_ACTIVITY_FILTERS) =>
            matchesDotActivity(instance, filters, new Set())

        expect(shown(run(true, 60, 1))).toBe(true)
        expect(shown(run(false, 900, 6))).toBe(true)
        for (const fail of [run(false, 899, 6), run(false, 900, 5), run(false, 900, 51)]) {
            expect(shown(fail)).toBe(false)
            expect(shown(fail, { ...DEFAULT_DOT_ACTIVITY_FILTERS, hideShortFails: false })).toBe(
                true
            )
        }
    })

    test("counts a lowman only when the player cleared it", () => {
        const failedTrio = InstanceFactory.forPlayer({
            playerCount: 3,
            player: { completed: false }
        })
        const filters = { ...DEFAULT_DOT_ACTIVITY_FILTERS, lowman: true, hideShortFails: false }
        expect(matchesDotActivity(failedTrio, filters, new Set())).toBe(false)
    })
})
