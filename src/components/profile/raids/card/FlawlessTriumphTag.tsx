"use client"

import { useMemo } from "react"
import Link from "~/components/Link"
import { useRaidCardContext } from "~/components/profile/raids/RaidCardContext"
import { useActivityTagLabels } from "~/hooks/profile/useActivityTagLabels"
import { useFlawlessTriumphs } from "~/hooks/profile/useFlawlessTriumphs"
import { FlawlessTriumphs } from "~/lib/profile/FlawlessTriumphs"
import { type RaidTag } from "~/lib/profile/RaidTags"
import { Tag } from "~/models/tag"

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
    const className =
        "border-line flex items-center border bg-black/50 px-1.5 py-0.5 text-xs font-semibold tracking-wider whitespace-nowrap text-white uppercase"

    return clear ? (
        <Link href={`/pgcr/${clear.instanceId}`} className={className}>
            {label}
        </Link>
    ) : (
        <span className={className}>{label}</span>
    )
}
