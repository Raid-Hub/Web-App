import { type RaidHubInstanceForPlayer } from "~/services/raidhub/types"

/** Bungie's per-character time counter stops here, so a reading this high says nothing. */
const TIME_PLAYED_CAP_SECONDS = 32767

const DAY_MS = 24 * 60 * 60 * 1000
/** A raid day starts at the 17:00 UTC daily reset. */
const RESET_MS = 17 * 60 * 60 * 1000

/** Raid days counted since the epoch. */
const dayNumber = (time: number) => Math.floor((time - RESET_MS) / DAY_MS)

export type DayTally = { seconds: number; clears: number }

export class RaidHeatMap {
    /** Time in raid and clears per raid day of each season, newest season first. */
    /** A raid day is named by the UTC date it starts on. */
    static dayKey(time: number) {
        return new Date(dayNumber(time) * DAY_MS).toISOString().slice(0, 10)
    }

    static bySeason(activities: Iterable<RaidHubInstanceForPlayer>) {
        const past = Array.from(activities).filter(a => Date.parse(a.dateCompleted) <= Date.now())
        const typical = this.typicalSeconds(past)
        const seasons = new Map<number, Map<string, DayTally>>()

        for (const activity of past) {
            const { timePlayedSeconds, completed } = activity.player
            const days = seasons.get(activity.season) ?? new Map<string, DayTally>()
            const key = this.dayKey(Date.parse(activity.dateCompleted))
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
        let newerFirst: number | undefined
        const today = dayNumber(Date.now())

        return seasons.map(({ season, days }) => {
            const { startDate, endDate } = published(season) ?? {}
            const played = Array.from(days.keys(), key => Date.parse(key) / DAY_MS)
            const first = Math.min(
                startDate ? dayNumber(Date.parse(startDate)) : Infinity,
                ...played
            )
            // The current season has no end date yet, and an unlisted season has no dates at all
            const end = Math.min(
                endDate ? dayNumber(Date.parse(endDate) - 1) : newerFirst ? -Infinity : today,
                newerFirst ? newerFirst - 1 : today
            )
            const last = Math.max(end, ...played)
            newerFirst = first

            // Midnight UTC of each raid day, so its UTC date is the day's name
            const dates = Array.from(
                { length: last - first + 1 },
                (_, i) => new Date((first + i) * DAY_MS)
            )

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
