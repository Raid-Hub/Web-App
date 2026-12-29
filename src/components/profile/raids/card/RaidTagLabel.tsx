"use client"

import { Flame } from "lucide-react"
import Link from "next/link"
import { useCallback } from "react"
import BasicDiamond from "~/components/icons/BasicDiamond"
import { useActivityTagLabels } from "~/hooks/profile/useActivityTagLabels"
import { useActivityDisplayParts } from "~/hooks/useActivityDisplayParts"
import { useDebouncedHover } from "~/hooks/util/useDebouncedHover"
import { Tag } from "~/models/tag"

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
    const isMaster = parts?.tags.includes(Tag.MASTER)

    function InnerTag() {
        return (
            <>
                {isBestPossible && <BasicDiamond sx={15} color="white" />}
                {isMaster && <Flame aria-hidden className="size-3 animate-pulse text-orange-400" />}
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
