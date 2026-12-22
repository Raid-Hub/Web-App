"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { RecentlyVisited, type VisitedKind, type VisitedPage } from "~/lib/storage/recentlyVisited"

const KIND_LABELS: Record<VisitedKind, string> = {
    player: "Player",
    activity: "Activity",
    clan: "Clan",
    multi: "Multi",
    board: "Board"
}

export const HomeRecentlyVisited = () => {
    const [pages, setPages] = useState<VisitedPage[]>([])

    useEffect(() => {
        setPages(RecentlyVisited.read())
    }, [])

    if (!pages.length) return null

    return (
        <section aria-labelledby="home-recent" className="border-line border-t py-5">
            <div className="mb-3 flex items-baseline justify-between">
                <h2
                    id="home-recent"
                    className="text-subtle text-xs font-semibold tracking-wider uppercase">
                    Recently visited
                </h2>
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
            <ul className="grid grid-cols-1 gap-x-6 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
                {pages.map(page => (
                    <li key={page.path} className="border-line border-b last:border-b-0">
                        <Link
                            href={page.path}
                            className="hover:bg-raise flex items-baseline gap-3 px-1 py-2 text-sm transition-colors">
                            <span className="text-subtle w-16 shrink-0 text-xs font-semibold tracking-wider uppercase">
                                {KIND_LABELS[page.kind]}
                            </span>
                            <span className="truncate">{page.title}</span>
                        </Link>
                    </li>
                ))}
            </ul>
        </section>
    )
}
