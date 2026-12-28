"use client"

import Link from "next/link"
import { useCallback } from "react"
import BasicDiamond from "~/components/icons/BasicDiamond"
import { useActivityTagLabels } from "~/hooks/profile/useActivityTagLabels"
import { useActivityDisplayParts } from "~/hooks/useActivityDisplayParts"
import { useDebouncedHover } from "~/hooks/util/useDebouncedHover"
import { Badge } from "~/shad/badge"

const RaidTagLabel = ({
    instanceId,
    setActiveId,
    isBestPossible,
    ...tagProps
}: {
    setActiveId: (instanceId: string) => void
    instanceId: string
    isBestPossible: boolean
    activityId: number
    playerCount: number
    fresh: boolean | null
    flawless: boolean | null
    versionId: number
    isContest: boolean
    completed: boolean
}) => {
    const hoverAction = useCallback(() => {
        setActiveId(instanceId)
    }, [setActiveId, instanceId])

    const { handleHover, handleLeave } = useDebouncedHover({ action: hoverAction, debounce: 750 })

    const tagLabels = useActivityTagLabels()
    const parts = useActivityDisplayParts(tagProps, {
        excludeTitle: true,
        includeFresh: true,
        pantheonTitleStyle: "full"
    })
    const label = parts ? tagLabels.labels(parts.tags) : null

    return label ? (
        <Badge variant="splash" asChild>
            <Link
                href={`/pgcr/${instanceId}`}
                onMouseEnter={handleHover}
                onMouseLeave={handleLeave}>
                {isBestPossible && <BasicDiamond sx={15} color="white" />}
                {label}
            </Link>
        </Badge>
    ) : null
}

export default RaidTagLabel
