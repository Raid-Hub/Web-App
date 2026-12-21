"use client"

import { useSearchParams } from "next/navigation"
import { LeaderboardEntryComponent } from "~/app/leaderboards/LeaderboardEntryComponent"
import { usePageProps } from "~/components/PageWrapper"
import { cn } from "~/lib/tw"
import { type RaidHubLeaderboardURL } from "~/services/raidhub/types"
import { type PageProps } from "./Leaderboard"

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
    const { layout } = usePageProps<PageProps<RaidHubLeaderboardURL>>()

    return (
        <section
            className={cn(
                layout === "individual" &&
                    "columns-1 gap-x-8 [column-rule:1px_solid_var(--line)] lg:columns-2 2xl:columns-3"
            )}>
            {props.entries.map(e => (
                <LeaderboardEntryComponent
                    key={e.id}
                    placementIcon={props.icons?.[e.rank]}
                    isTargetted={String(e.position) === params.get("position")}
                    {...e}
                />
            ))}
        </section>
    )
}
