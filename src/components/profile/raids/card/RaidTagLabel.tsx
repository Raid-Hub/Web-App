"use client"

import { useCallback } from "react"
import Link from "~/components/Link"
import BasicDiamond from "~/components/icons/BasicDiamond"
import { useActivityTagLabels } from "~/hooks/profile/useActivityTagLabels"
import { useActivityDisplayParts } from "~/hooks/useActivityDisplayParts"
import { useDebouncedHover } from "~/hooks/util/useDebouncedHover"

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
    skullHashes: readonly number[]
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

    function InnerTag() {
        return (
            <>
                {isBestPossible && <BasicDiamond sx={15} color="white" />}
                <span>{label}</span>
            </>
        )
    }

    return label ? (
        <Link
            className="border-line flex h-full cursor-pointer items-center justify-center gap-1.5 border bg-black/50 px-1.5 py-0.5 text-xs font-semibold tracking-wider whitespace-nowrap text-white uppercase"
            href={`/pgcr/${instanceId}`}
            onMouseEnter={handleHover}
            onMouseLeave={handleLeave}>
            <InnerTag />
        </Link>
    ) : null
}

export default RaidTagLabel
