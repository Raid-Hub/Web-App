"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import {
    RECENTLY_VISITED_LABELS,
    RecentlyVisited,
    type VisitedPage
} from "~/lib/storage/recentlyVisited"
import { Button } from "~/shad/button"

const HOME_ENTRIES = 6

export const HomeRecentlyVisited = () => {
    const [pages, setPages] = useState<VisitedPage[]>([])

    useEffect(() => {
        setPages(RecentlyVisited.read())
    }, [])

    if (!pages.length) return null

    return (
        <div className="border-line flex flex-col gap-1.5 border-t py-3 sm:flex-row sm:items-center sm:gap-4">
            <span className="text-subtle text-xs font-semibold tracking-wider whitespace-nowrap uppercase sm:w-44">
                Recently visited
            </span>
            <ul className="flex min-w-0 flex-1 flex-wrap gap-2">
                {pages.slice(0, HOME_ENTRIES).map(page => (
                    <li key={page.path} className="min-w-0">
                        <Button variant="outline" size="sm" asChild>
                            <Link href={page.path} className="max-w-64">
                                <span className="text-subtle font-normal">
                                    {RECENTLY_VISITED_LABELS[page.kind]}
                                </span>
                                <span className="truncate">{page.title}</span>
                            </Link>
                        </Button>
                    </li>
                ))}
            </ul>
            <button
                type="button"
                className="text-subtle hover:text-foreground self-start text-xs transition-colors sm:self-center"
                onClick={() => {
                    RecentlyVisited.clear()
                    setPages([])
                }}>
                Clear
            </button>
        </div>
    )
}
