"use client"

import { History } from "lucide-react"
import Link from "next/link"
import { useEffect, useState } from "react"
import { RecentlyVisited, type VisitedPage } from "~/lib/storage/recentlyVisited"
import { VisitedKindIcon } from "./VisitedKindIcon"

const HOME_ENTRIES = 5

export const HomeRecentlyVisited = () => {
    const [pages, setPages] = useState<VisitedPage[]>([])

    useEffect(() => {
        setPages(RecentlyVisited.read())
    }, [])

    if (!pages.length) return null

    return (
        <div className="text-muted-foreground flex max-w-4xl flex-wrap items-center justify-center gap-x-5 gap-y-1.5 text-sm">
            <span className="text-subtle flex items-center gap-1.5 text-xs font-semibold tracking-wider uppercase">
                <History className="size-3.5" />
                Recent
            </span>
            {pages.slice(0, HOME_ENTRIES).map(page => (
                <Link
                    key={page.path}
                    href={page.path}
                    className="hover:text-foreground flex max-w-44 items-baseline gap-1.5 transition-colors">
                    <VisitedKindIcon kind={page.kind} className="self-center" />
                    <span className="text-foreground truncate underline-offset-4 hover:underline">
                        {RecentlyVisited.displayTitle(page)}
                    </span>
                </Link>
            ))}
            <button
                type="button"
                className="text-subtle hover:text-foreground text-xs transition-colors"
                onClick={() => {
                    RecentlyVisited.clear()
                    setPages([])
                }}>
                Clear
            </button>
        </div>
    )
}
