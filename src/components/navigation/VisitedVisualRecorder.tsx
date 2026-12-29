"use client"

import { usePathname } from "next/navigation"
import { useEffect } from "react"
import { DotActivityState } from "~/lib/storage/dotActivityState"
import { RecentlyVisited, type VisitedVisual } from "~/lib/storage/recentlyVisited"

export const VisitedVisualRecorder = ({
    visual,
    activityInstanceId
}: {
    visual: VisitedVisual | null
    activityInstanceId?: string
}) => {
    const pathname = usePathname()
    const serialized = visual ? JSON.stringify(visual) : null

    useEffect(() => {
        if (serialized) {
            RecentlyVisited.setVisual(pathname, JSON.parse(serialized) as VisitedVisual)
        }
    }, [pathname, serialized])

    useEffect(() => {
        if (activityInstanceId) DotActivityState.markViewed(activityInstanceId)
    }, [activityInstanceId])

    return null
}
