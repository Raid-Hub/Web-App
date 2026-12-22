import { type QueryKey } from "@tanstack/react-query"
import { Suspense, type ReactNode } from "react"
import { PageWrapper } from "~/components/PageWrapper"
import {
    type PathParamsForLeaderboardURL,
    type RaidHubLeaderboardURL
} from "~/services/raidhub/types"
import { LeaderboardControls } from "./LeaderboardControls"
import { LeaderboardEntriesSuspense } from "./LeaderboardEntriesSuspense"
import { LeaderboardWidthFrame, LeaderboardWidthProvider } from "./LeaderboardWidth"

export type PageProps<T extends RaidHubLeaderboardURL, X extends boolean = false> = {
    entriesPerPage: number
    layout: "team" | "individual"
    queryKey: QueryKey
} & (X extends false ? { apiUrl: T; params: PathParamsForLeaderboardURL<T> } : unknown)

export const Leaderboard = <T extends RaidHubLeaderboardURL, X extends boolean>(props: {
    heading: (actions: ReactNode) => ReactNode
    entries: ReactNode
    extraControls?: ReactNode
    hasPages: boolean
    hasSearch: boolean
    external: X
    pageProps: PageProps<T, X>
}) => {
    return (
        <PageWrapper pageProps={props.pageProps}>
            <LeaderboardWidthProvider>
                {props.heading(
                    /* Required to suspend because of the useSearchParams() hook */
                    <Suspense>
                        <div className="flex flex-wrap items-center gap-2">
                            {props.extraControls}
                            <LeaderboardControls
                                hasPages={props.hasPages}
                                hasSearch={props.hasSearch}
                            />
                        </div>
                    </Suspense>
                )}
                <LeaderboardWidthFrame>
                    <LeaderboardEntriesSuspense>{props.entries}</LeaderboardEntriesSuspense>
                </LeaderboardWidthFrame>
            </LeaderboardWidthProvider>
        </PageWrapper>
    )
}
