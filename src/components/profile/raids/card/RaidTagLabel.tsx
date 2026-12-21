"use client"

import Link from "next/link"
import { useCallback } from "react"
import BasicDiamond from "~/components/icons/BasicDiamond"
import { useAttributedRaidName } from "~/hooks/useAttributedRaidName"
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
}) => {
    const hoverAction = useCallback(() => {
        setActiveId(instanceId)
    }, [setActiveId, instanceId])

    const { handleHover, handleLeave } = useDebouncedHover({ action: hoverAction, debounce: 750 })

    const label = useAttributedRaidName(tagProps, {
        excludeRaidName: true,
        includeFresh: true
    })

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
            className="flex h-full cursor-pointer items-center justify-center gap-[0.35em] rounded-[5px] border-[0.1px] border-[rgba(111,111,111,0.229)] bg-[rgba(31,31,31,0.737)] px-[5px] py-[2px] whitespace-nowrap text-white"
            href={`/pgcr/${instanceId}`}
            onMouseEnter={handleHover}
            onMouseLeave={handleLeave}>
            <InnerTag />
        </Link>
    ) : null
}

export default RaidTagLabel
