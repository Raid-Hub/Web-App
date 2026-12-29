import { type RaidHubInstanceForPlayer } from "~/services/raidhub/types"

export class RaidSummary {
    /** How one raid's clears split; unknown is a clear whose start the API could not determine. */
    static clearBreakdown(activities: readonly RaidHubInstanceForPlayer[]) {
        const clears = activities.filter(activity => activity.player.completed)
        const full = clears.filter(activity => activity.fresh === true).length
        const checkpoint = clears.filter(activity => activity.fresh === false).length

        return {
            clears: clears.length,
            full,
            checkpoint,
            unknown: clears.length - full - checkpoint
        }
    }

    /** Lifetime totals across raids. The streak is the current one: clears since the last raid not completed. */
    static totals(
        activities: readonly RaidHubInstanceForPlayer[],
        raidActivityIds: ReadonlySet<number>
    ) {
        const raids = activities
            .filter(activity => raidActivityIds.has(activity.activityId))
            .sort((a, b) => Date.parse(b.dateCompleted) - Date.parse(a.dateCompleted))
        const legitimate = raids.filter(
            activity => activity.player.completed && !activity.isBlacklisted
        )
        const lastMiss = raids.findIndex(activity => !activity.player.completed)

        return {
            flawless: legitimate.filter(activity => activity.flawless === true).length,
            duo: legitimate.filter(activity => activity.playerCount === 2).length,
            trio: legitimate.filter(activity => activity.playerCount === 3).length,
            streak: lastMiss === -1 ? raids.length : lastMiss
        }
    }
}
