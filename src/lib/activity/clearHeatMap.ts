import { type RaidHubInstanceForPlayer } from "~/services/raidhub/types"
import { getLocalDateKey, parseLocalDateKey } from "./sessions"

export class ClearHeatMap {
    /** Clears per local day of each season, newest season first. */
    static bySeason(activities: Iterable<RaidHubInstanceForPlayer>) {
        const seasons = new Map<number, Map<string, number>>()

        for (const activity of activities) {
            const completedAt = new Date(activity.dateCompleted)
            if (!activity.player.completed || completedAt.getTime() > Date.now()) continue

            const counts = seasons.get(activity.season) ?? new Map<string, number>()
            const key = getLocalDateKey(completedAt)
            counts.set(key, (counts.get(key) ?? 0) + 1)
            seasons.set(activity.season, counts)
        }

        return Array.from(seasons, ([season, counts]) => ({ season, counts })).sort(
            (a, b) => b.season - a.season
        )
    }

    /**
     * Each season's days, for seasons given newest first. A grid runs over the published dates,
     * stops today and where the newer season's grid starts, and widens to any clear outside that.
     */
    static grids(
        seasons: readonly { season: number; counts: ReadonlyMap<string, number> }[],
        published: (season: number) => { startDate?: string; endDate?: string } | undefined
    ) {
        let newerStart: Date | undefined

        return seasons.map(({ season, counts }) => {
            const { startDate, endDate } = published(season) ?? {}
            const cleared = Array.from(counts.keys(), key => parseLocalDateKey(key).getTime())
            const first = new Date(
                Math.min(startDate ? Date.parse(startDate) : Infinity, ...cleared)
            )
            // Bungie dates the running season's end decades out, and lists a new season late
            const end = Math.min(
                endDate ? Date.parse(endDate) : newerStart ? -Infinity : Date.now(),
                newerStart ? newerStart.getTime() - 1 : Date.now()
            )
            const last = Math.max(end, ...cleared)

            const days: Date[] = []
            for (
                let date = new Date(first.getFullYear(), first.getMonth(), first.getDate());
                date.getTime() <= last;
                date = new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1)
            ) {
                days.push(date)
            }
            newerStart = days[0]

            return { season, counts, days }
        })
    }

    /**
     * The lowest count of each shade. Shades split the player's active days into quarters, so one
     * marathon day does not wash every other day out to the faintest shade.
     */
    static shades(counts: readonly number[]) {
        const sorted = [...counts].sort((a, b) => a - b)
        if (!sorted.length) return []

        const bounds = [0, 0.25, 0.5, 0.75].map(share => sorted[Math.floor(share * sorted.length)])
        return Array.from(new Set(bounds))
    }

    /** 0 for a day without clears, otherwise 1 up to the number of shades. */
    static level(count: number, shades: readonly number[]) {
        return shades.filter(bound => count >= bound).length
    }
}
