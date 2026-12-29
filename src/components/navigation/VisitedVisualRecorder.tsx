"use client"

import { usePathname } from "next/navigation"
import { useEffect } from "react"
import { RecentlyVisited, type VisitedVisual } from "~/lib/storage/recentlyVisited"

export const VisitedVisualRecorder = ({ visual }: { visual: VisitedVisual | null }) => {
    const pathname = usePathname()
    const serialized = visual ? JSON.stringify(visual) : null

    useEffect(() => {
        if (serialized) {
            RecentlyVisited.setVisual(pathname, JSON.parse(serialized) as VisitedVisual)
        }
    }, [pathname, serialized])

    return null
}
