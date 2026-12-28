"use client"

import Link from "next/link"
import { useMemo } from "react"
import { useRaidCardContext } from "~/components/profile/raids/RaidCardContext"
import { useActivityTagLabels } from "~/hooks/profile/useActivityTagLabels"
import { useFlawlessTriumphs } from "~/hooks/profile/useFlawlessTriumphs"
import { FlawlessTriumphs } from "~/lib/profile/FlawlessTriumphs"
import { type RaidTag } from "~/lib/profile/RaidTags"
import { Tag } from "~/models/tag"
import { Badge } from "~/shad/badge"

/** Stands in for a flawless tag when the triumph is held but no tagged clear is flawless. */
export const FlawlessTriumphTag = ({ tags }: { tags: readonly RaidTag[] }) => {
    const { activities, raidId } = useRaidCardContext()
    const tagLabels = useActivityTagLabels()
    const earned = useFlawlessTriumphs()

    const clear = useMemo(
        () => (activities ? FlawlessTriumphs.clear(Array.from(activities.values())) : null),
        [activities]
    )

    if (!activities || !earned?.has(raidId) || tags.some(tag => tag.activity.flawless)) return null

    const label = tagLabels.label(Tag.FLAWLESS)

    return clear ? (
        <Badge variant="splash" asChild>
            <Link href={`/pgcr/${clear.instanceId}`}>{label}</Link>
        </Badge>
    ) : (
        <Badge variant="splash">{label}</Badge>
    )
}
