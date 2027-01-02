"use client"

import { useRaidSeals } from "~/hooks/profile/useRaidSeals"
import { SealButton } from "./SealButton"

/** The seal of one raid or Pantheon season, where the page already names it. */
export const ActivitySeal = ({
    activityId,
    className
}: {
    activityId: number
    className?: string
}) => {
    const seal = useRaidSeals()?.find(s => s.activityIds.includes(activityId))

    return seal ? <SealButton seal={seal} size={36} className={className} /> : null
}
