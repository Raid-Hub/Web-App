"use client"

import { useSearchParams } from "next/navigation"
import { LeaderboardEntryComponent } from "~/app/leaderboards/LeaderboardEntryComponent"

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

    return (
        <section className="flex basis-[max-content] flex-wrap items-center justify-center gap-4">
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
