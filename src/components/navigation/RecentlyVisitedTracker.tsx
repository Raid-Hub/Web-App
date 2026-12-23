"use client"

import { usePathname } from "next/navigation"
import { useEffect } from "react"
import { RecentlyVisited } from "~/lib/storage/recentlyVisited"

const TITLE_SETTLE_MS = 800

export const RecentlyVisitedTracker = () => {
    const pathname = usePathname()

    useEffect(() => {
        const kind = RecentlyVisited.classify(pathname)
        if (!kind) return

        const timer = setTimeout(() => {
            const title = document.title.replace(/\s*\|\s*RaidHub\s*$/, "").trim()
            if (!title || title === "RaidHub" || /not found/i.test(title)) return
            RecentlyVisited.record({
                path: pathname,
                title,
                kind,
                visitedAt: new Date().toISOString()
            })
        }, TITLE_SETTLE_MS)

        return () => clearTimeout(timer)
    }, [pathname])

    return null
}
