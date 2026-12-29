import { LeaderboardEntries } from "./LeaderboardEntries"
import { LeaderboardEntriesLoading } from "./LeaderboardEntriesLoading"
import { type UseLeaderboardResult } from "./useLeaderboard"

export const LeaderboardEntriesLoadingWrapper = ({
    icons,
    ...query
}: UseLeaderboardResult & { icons?: Record<number, JSX.Element> }) => {
    // No data is not an empty board: a failed server fetch gets cached, and the browser fills it in
    if (query.isFetching || query.data === undefined) {
        return <LeaderboardEntriesLoading />
    }
    return <LeaderboardEntries entries={query.data} icons={icons} />
}
