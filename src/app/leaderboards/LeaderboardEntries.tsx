"use client"

import { useSearchParams } from "next/navigation"
import { LeaderboardEntryComponent } from "~/app/leaderboards/LeaderboardEntryComponent"
import { usePageProps } from "~/components/PageWrapper"
import { type RaidHubLeaderboardURL } from "~/services/raidhub/types"
import { type PageProps } from "./Leaderboard"
import { LeaderboardColumns } from "./LeaderboardColumns"

export type LeaderboardEntryPlayer = {
    id: string
    displayName: string
    iconUrl?: string
    url?: string
}
export type LeaderboardEntry = {
    id: string
    rank: number
    position: number
    value: number
    valueFormat: "duration" | "numerical"
    url?: string
} & (
    | {
          type: "player"
          player: LeaderboardEntryPlayer
      }
    | {
          type: "team"
          team: LeaderboardEntryPlayer[]
      }
)

export const LeaderboardEntries = (props: {
    entries: LeaderboardEntry[]
    icons?: Record<number, JSX.Element>
}) => {
    const params = useSearchParams()
    const { layout, entriesPerPage } = usePageProps<PageProps<RaidHubLeaderboardURL>>()

    return (
        <LeaderboardColumns entriesPerPage={entriesPerPage} stacked={layout !== "individual"}>
            {props.entries.map(e => (
                <LeaderboardEntryComponent
                    key={e.id}
                    placementIcon={props.icons?.[e.rank]}
                    isTargetted={String(e.position) === params.get("position")}
                    {...e}
                />
            ))}
        </LeaderboardColumns>
    )
}
