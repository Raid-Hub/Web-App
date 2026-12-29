import { type RaidHubInstanceForPlayer } from "~/services/raidhub/types"
import { getLocalDateKey, parseLocalDateKey } from "./sessions"

/** Bungie's per-character time counter stops here, so a reading this high says nothing. */
const TIME_PLAYED_CAP_SECONDS = 32767

export type DayTally = { seconds: number; clears: number }

export class RaidHeatMap {
    /** Time in raid and clears per local day of each season, newest season first. */
    static bySeason(activities: Iterable<RaidHubInstanceForPlayer>) {
        const past = Array.from(activities).filter(a => Date.parse(a.dateCompleted) <= Date.now())
        const typical = this.typicalSeconds(past)
        const seasons = new Map<number, Map<string, DayTally>>()

        for (const activity of past) {
            const { timePlayedSeconds, completed } = activity.player
            const days = seasons.get(activity.season) ?? new Map<string, DayTally>()
            const key = getLocalDateKey(new Date(activity.dateCompleted))
            const day = days.get(key) ?? { seconds: 0, clears: 0 }

            day.seconds += Math.min(
                timePlayedSeconds < TIME_PLAYED_CAP_SECONDS ? timePlayedSeconds : typical,
                // An instance held open for days is no measure either, but it does bound the player
                activity.duration
            )
            day.clears += completed ? 1 : 0

            days.set(key, day)
            seasons.set(activity.season, days)
        }

        return Array.from(seasons, ([season, days]) => ({ season, days })).sort(
            (a, b) => b.season - a.season
        )
    }

    /** The player's median time in a run, over the runs Bungie could still count. */
    private static typicalSeconds(activities: readonly RaidHubInstanceForPlayer[]) {
        const counted = activities
            .map(a => a.player.timePlayedSeconds)
            .filter(seconds => seconds < TIME_PLAYED_CAP_SECONDS)
            .sort((a, b) => a - b)
        return counted[Math.floor(counted.length / 2)] ?? 0
    }

    /**
     * Each season's calendar, for seasons given newest first. A grid runs over the published dates,
     * stops today and where the newer season's grid starts, and widens to any clear outside that.
     */
    static grids(
        seasons: readonly { season: number; days: ReadonlyMap<string, DayTally> }[],
        published: (season: number) => { startDate?: string; endDate?: string } | undefined
    ) {
        let newerStart: Date | undefined

        return seasons.map(({ season, days }) => {
            const { startDate, endDate } = published(season) ?? {}
            const cleared = Array.from(days.keys(), key => parseLocalDateKey(key).getTime())
            const first = new Date(
                Math.min(startDate ? Date.parse(startDate) : Infinity, ...cleared)
            )
            // Bungie can date a season's end decades out, or not list the season at all
            const end = Math.min(
                endDate ? Date.parse(endDate) : newerStart ? -Infinity : Date.now(),
                newerStart ? newerStart.getTime() - 1 : Date.now()
            )
            const last = Math.max(end, ...cleared)

            const dates: Date[] = []
            for (
                let date = new Date(first.getFullYear(), first.getMonth(), first.getDate());
                date.getTime() <= last;
                date = new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1)
            ) {
                dates.push(date)
            }
            newerStart = dates[0]

            return { season, days, dates }
        })
    }

    /**
     * The lowest count of each shade. Shades split the player's active days into quarters, so one
     * marathon day does not wash every other day out to the faintest shade.
     */
    static shades(values: readonly number[]) {
        const sorted = [...values].sort((a, b) => a - b)
        if (!sorted.length) return []

        const bounds = [0, 0.25, 0.5, 0.75].map(share => sorted[Math.floor(share * sorted.length)])
        return Array.from(new Set(bounds))
    }

    /** 0 for a day without raiding, otherwise 1 up to the number of shades. */
    static level(seconds: number, shades: readonly number[]) {
        return seconds ? shades.filter(bound => seconds >= bound).length : 0
    }
}
