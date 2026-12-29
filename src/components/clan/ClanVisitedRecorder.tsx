"use client"

import type { ClanBanner } from "bungie-net-core/models"
import { VisitedVisualRecorder } from "~/components/navigation/VisitedVisualRecorder"
import { useClanBanner } from "~/services/bungie/hooks"

export const ClanVisitedRecorder = ({ banner }: { banner: ClanBanner }) => {
    const resolved = useClanBanner(banner)
    const isResolved = !!resolved.gonfalcons.path
    return (
        <VisitedVisualRecorder
            visual={isResolved ? { type: "clanBanner", banner: resolved } : null}
        />
    )
}
