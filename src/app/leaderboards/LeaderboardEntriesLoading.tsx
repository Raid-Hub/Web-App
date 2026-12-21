"use client"

import { usePageProps } from "~/components/PageWrapper"
import { usePage } from "~/hooks/util/usePage"
import { type RaidHubLeaderboardURL } from "~/services/raidhub/types"
import { Skeleton } from "~/shad/skeleton"
import { type PageProps } from "./Leaderboard"
import { LeaderboardColumns } from "./LeaderboardColumns"

export const LeaderboardEntriesLoading = () => {
    const page = usePage()
    const { entriesPerPage, layout } = usePageProps<PageProps<RaidHubLeaderboardURL>>()

    return (
        <LeaderboardColumns entriesPerPage={entriesPerPage} stacked={layout !== "individual"}>
            {Array.from({ length: entriesPerPage }, (_, idx) => (
                <div
                    key={idx}
                    className="border-line relative flex w-full break-inside-avoid items-center gap-4 border-b px-3 py-2">
                    <div className="text-subtle flex w-10 shrink-0 items-center text-sm tabular-nums">
                        {(page - 1) * entriesPerPage + idx + 1}
                    </div>
                    <div className="min-w-0 flex-1">
                        {layout === "individual" ? (
                            <Skeleton className="h-6 w-40" />
                        ) : (
                            <div className="grid w-full gap-x-4 gap-y-1 sm:grid-cols-3 2xl:grid-cols-6">
                                {Array.from({ length: 6 }, (_, playerIdx) => (
                                    <Skeleton key={playerIdx} className="h-6 w-full" />
                                ))}
                            </div>
                        )}
                    </div>
                    <div className="flex min-w-24 shrink-0 items-center justify-end">
                        <Skeleton className="h-4 w-20" />
                    </div>
                </div>
            ))}
        </LeaderboardColumns>
    )
}
