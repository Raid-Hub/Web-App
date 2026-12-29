"use client"

import { VisitedVisualRecorder } from "~/components/navigation/VisitedVisualRecorder"
import { type ResolvedClanBanner } from "~/lib/storage/recentlyVisited"

export const ClanVisitedRecorder = ({ banner }: { banner: ResolvedClanBanner }) => {
    const isResolved = !!banner.gonfalcons.path
    return (
        <VisitedVisualRecorder
            visual={isResolved ? { type: "clanBanner", banner } : null}
        />
    )
}
