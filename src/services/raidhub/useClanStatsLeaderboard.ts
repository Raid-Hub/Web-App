import { useQuery } from "@tanstack/react-query"
import {
    type ClanStatsColumns,
    type RaidHubLeaderboardClanResponse
} from "~/services/raidhub/types"
import { parseClanLeaderboard } from "./clanLeaderboard"
import { getRaidHubApi } from "./common"

export const useClanStatsLeaderboard = ({
    column = "weighted_contest_score",
    page,
    count
}: {
    column?: ClanStatsColumns
    page: number
    count?: number
}) => {
    return useQuery<
        RaidHubLeaderboardClanResponse["entries"],
        Error,
        RaidHubLeaderboardClanResponse["entries"],
        ["raidhub", "leaderboard", "clan", ClanStatsColumns, number]
    >({
        queryKey: ["raidhub", "leaderboard", "clan", column, page],
        queryFn: ({ queryKey }) =>
            getRaidHubApi("/leaderboard/clan", null, {
                column: queryKey[3],
                page: queryKey[4],
                count
            }).then(res => parseClanLeaderboard(res.response, queryKey[4]).entries),
        staleTime: 300_000,
        refetchOnReconnect: true,
        refetchOnWindowFocus: false
    })
}
