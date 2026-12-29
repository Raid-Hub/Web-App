import { describe, expect, test } from "bun:test"
import { InstanceFactory } from "~/test/factories"
import { ClearHeatMap } from "./clearHeatMap"
import { getLocalDateKey } from "./sessions"

const completedAt = (year: number, month: number, day: number, hour = 12) =>
    new Date(year, month, day, hour).toISOString()

describe("ClearHeatMap", () => {
    test("a clear is counted in its own season, newest season first", () => {
        const seasons = ClearHeatMap.bySeason([
            InstanceFactory.forPlayer({ season: 26, dateCompleted: completedAt(2025, 6, 15) }),
            InstanceFactory.forPlayer({ season: 27, dateCompleted: completedAt(2025, 6, 15, 18) }),
            InstanceFactory.forPlayer({ season: 27, dateCompleted: completedAt(2025, 6, 15, 23) })
        ])

        expect(seasons.map(({ season, counts }) => [season, [...counts]])).toEqual([
            [27, [["2025-07-15", 2]]],
            [26, [["2025-07-15", 1]]]
        ])
    })

    test("failed and future-dated runs do not color a day", () => {
        const seasons = ClearHeatMap.bySeason([
            InstanceFactory.forPlayer({
                dateCompleted: completedAt(2024, 1, 29),
                player: { completed: false }
            }),
            InstanceFactory.forPlayer({ dateCompleted: completedAt(2999, 0, 3) })
        ])

        expect(seasons).toEqual([])
    })

    test("a clear outside the season's published dates is not left off the grid", () => {
        const [grid] = ClearHeatMap.grids(
            [{ season: 27, counts: new Map([["2025-07-14", 1]]) }],
            () => ({ startDate: completedAt(2025, 6, 15), endDate: completedAt(2025, 6, 17) })
        )

        expect(grid.days.map(getLocalDateKey)).toEqual([
            "2025-07-14",
            "2025-07-15",
            "2025-07-16",
            "2025-07-17"
        ])
    })

    test("a season with a placeholder end date stops where the next season starts", () => {
        const [, older] = ClearHeatMap.grids(
            [
                { season: 29, counts: new Map([["2026-06-09", 1]]) },
                { season: 28, counts: new Map([["2026-06-01", 1]]) }
            ],
            season =>
                season === 28
                    ? { startDate: completedAt(2026, 5, 1), endDate: completedAt(2099, 0, 1) }
                    : undefined
        )

        expect(getLocalDateKey(older.days.at(-1)!)).toBe("2026-06-08")
    })

    test("one marathon day does not flatten ordinary days into one shade", () => {
        const shades = ClearHeatMap.shades([1, 2, 3, 4, 5, 6, 7, 90])

        expect([1, 3, 5, 90].map(count => ClearHeatMap.level(count, shades))).toEqual([1, 2, 3, 4])
    })
})
