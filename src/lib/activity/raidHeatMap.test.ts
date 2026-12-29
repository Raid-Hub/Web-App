import { describe, expect, test } from "bun:test"
import { InstanceFactory } from "~/test/factories"
import { RaidHeatMap } from "./raidHeatMap"

const completedAt = (year: number, month: number, day: number, hour = 18) =>
    new Date(Date.UTC(year, month, day, hour)).toISOString()

const run = ({
    season = 27,
    day = 15,
    duration = 3600,
    played = 3600,
    completed = true
}: {
    season?: number
    day?: number
    duration?: number
    played?: number
    completed?: boolean
} = {}) =>
    InstanceFactory.forPlayer({
        season,
        duration,
        dateCompleted: completedAt(2025, 6, day),
        player: { completed, timePlayedSeconds: played }
    })

const tallies = (activities: ReturnType<typeof run>[]) =>
    RaidHeatMap.bySeason(activities).map(({ season, days }) => [season, [...days.values()]])

describe("RaidHeatMap", () => {
    test("a run before the 17:00 UTC reset belongs to the day before", () => {
        const [{ days }] = RaidHeatMap.bySeason([
            InstanceFactory.forPlayer({ dateCompleted: completedAt(2025, 6, 15, 16) }),
            InstanceFactory.forPlayer({ dateCompleted: completedAt(2025, 6, 15, 17) })
        ])

        expect([...days.keys()]).toEqual(["2025-07-14", "2025-07-15"])
    })

    test("a wipe adds its time but no clear, in its own season, newest season first", () => {
        expect(
            tallies([run({ season: 26 }), run(), run({ completed: false, played: 600 })])
        ).toEqual([
            [27, [{ seconds: 4200, clears: 1 }]],
            [26, [{ seconds: 3600, clears: 1 }]]
        ])
    })

    test("a stopped time counter does not turn one idle run into a marathon day", () => {
        const [{ days }] = RaidHeatMap.bySeason([
            run({ day: 14, played: 1000 }),
            run({ day: 14, played: 1200 }),
            run({ day: 14, played: 1400 }),
            run({ duration: 219470, played: 32767, completed: false })
        ])

        expect(days.get("2025-07-15")).toEqual({ seconds: 1200, clears: 0 })
    })

    test("a player is not credited more time than the instance lasted", () => {
        expect(tallies([run({ duration: 900, played: 1800 })])).toEqual([
            [27, [{ seconds: 900, clears: 1 }]]
        ])
    })

    test("future-dated runs do not color a day", () => {
        const activity = InstanceFactory.forPlayer({
            dateCompleted: completedAt(2999, 0, 3),
            player: { timePlayedSeconds: 600 }
        })

        expect(RaidHeatMap.bySeason([activity])).toEqual([])
    })

    test("a day outside the season's published dates is not left off the grid", () => {
        const [grid] = RaidHeatMap.grids(
            [{ season: 27, days: new Map([["2025-07-14", { seconds: 1, clears: 0 }]]) }],
            () => ({ startDate: completedAt(2025, 6, 15), endDate: completedAt(2025, 6, 17) })
        )

        expect(grid.dates.map(date => date.toISOString().slice(0, 10))).toEqual([
            "2025-07-14",
            "2025-07-15",
            "2025-07-16",
            "2025-07-17"
        ])
    })

    test("a season with a placeholder end date stops where the next season starts", () => {
        const tally = { seconds: 1, clears: 0 }
        const [, older] = RaidHeatMap.grids(
            [
                { season: 29, days: new Map([["2026-06-09", tally]]) },
                { season: 28, days: new Map([["2026-06-01", tally]]) }
            ],
            season =>
                season === 28
                    ? { startDate: completedAt(2026, 5, 1), endDate: completedAt(2099, 0, 1) }
                    : undefined
        )

        expect(older.dates.at(-1)!.toISOString().slice(0, 10)).toBe("2026-06-08")
    })

    test("one marathon day does not flatten ordinary days into one shade", () => {
        const shades = RaidHeatMap.shades([1, 2, 3, 4, 5, 6, 7, 90])

        expect([1, 3, 5, 90].map(value => RaidHeatMap.level(value, shades))).toEqual([1, 2, 3, 4])
    })
})
