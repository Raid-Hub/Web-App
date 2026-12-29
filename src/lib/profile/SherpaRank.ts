import { type RaidHubPlayerProfileResponse } from "~/services/raidhub/types"

export class SherpaRank {
    static readonly BADGE_CUTOFF = 500

    /** The best rank across linked accounts on one raid's sherpa leaderboard, if it earns a badge. */
    static best(players: readonly RaidHubPlayerProfileResponse[], activityId: number) {
        const ranks = players
            .map(p => p.stats.activity[activityId]?.sherpasRank)
            .filter((rank): rank is number => !!rank && rank <= SherpaRank.BADGE_CUTOFF)

        return ranks.length ? Math.min(...ranks) : null
    }
}
