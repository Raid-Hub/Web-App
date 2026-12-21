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
        <PageWrapper pageProps={props.pageProps}>
            {props.heading}
            <div className="border-line relative mb-6 flex flex-wrap items-center justify-between gap-4 border-y py-2">
                {/* Required to suspend because of the useSearchParams() hook */}
                <Suspense>
                    {props.extraControls}
                    <LeaderboardControls hasPages={props.hasPages} hasSearch={props.hasSearch} />
                </Suspense>
            </div>
            <LeaderboardEntriesSuspense>{props.entries}</LeaderboardEntriesSuspense>
        </PageWrapper>
    )
}
