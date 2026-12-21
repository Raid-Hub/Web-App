import { type QueryKey } from "@tanstack/react-query"
import { Suspense, type ReactNode } from "react"
import { PageWrapper } from "~/components/PageWrapper"
import {
    type PathParamsForLeaderboardURL,
    type RaidHubLeaderboardURL
} from "~/services/raidhub/types"
import { LeaderboardControls } from "./LeaderboardControls"
import { LeaderboardEntriesSuspense } from "./LeaderboardEntriesSuspense"

export type PageProps<T extends RaidHubLeaderboardURL, X extends boolean = false> = {
    entriesPerPage: number
    layout: "team" | "individual"
    queryKey: QueryKey
} & (X extends false ? { apiUrl: T; params: PathParamsForLeaderboardURL<T> } : unknown)

export const Leaderboard = <T extends RaidHubLeaderboardURL, X extends boolean>(props: {
    heading: ReactNode
    entries: ReactNode
    extraControls?: ReactNode
    hasPages: boolean
    hasSearch: boolean
    external: X
    pageProps: PageProps<T, X>
}) => {
    return (
        <PageWrapper pageProps={props.pageProps} className="max-w-500">
            <div className="flex items-center justify-center gap-4">
                <div className="flex flex-col items-center justify-center gap-6">
                    <div className="min-w-[calc(min(95%,500px))]">
                        {props.heading}
                        <div className="relative flex items-center justify-center gap-4">
                            {/* Required to suspend because of the useSearchParams() hook */}
                            <Suspense>
                                {props.extraControls}
                                <LeaderboardControls
                                    hasPages={props.hasPages}
                                    hasSearch={props.hasSearch}
                                />
                            </Suspense>
                        </div>
                    </div>
                    <LeaderboardEntriesSuspense>{props.entries}</LeaderboardEntriesSuspense>
                </div>
            </div>
        </PageWrapper>
    )
}
