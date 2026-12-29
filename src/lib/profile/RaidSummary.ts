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
}
