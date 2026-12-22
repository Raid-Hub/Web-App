"use client"

import { History } from "lucide-react"
import Link from "next/link"
import { useEffect, useState } from "react"
import { useLocale } from "~/components/providers/LocaleManager"
import { formattedTimeSince } from "~/lib/presentation/dates"
import { RecentlyVisited, type VisitedPage } from "~/lib/storage/recentlyVisited"
import { VisitedKindIcon } from "./VisitedKindIcon"

const HOME_ENTRIES = 5

export const HomeRecentlyVisited = () => {
    const { locale } = useLocale()
    const [pages, setPages] = useState<VisitedPage[]>([])

    useEffect(() => {
        setPages(RecentlyVisited.read())
    }, [])

    if (!pages.length) return null

    return (
        <section aria-labelledby="home-recent" className="w-full max-w-xl">
            <div className="border-line mb-1 flex items-center justify-between border-b pb-1.5">
                <h2
                    id="home-recent"
                    className="text-subtle flex items-center gap-1.5 text-xs font-semibold tracking-wider uppercase">
                    <History className="size-3.5" />
                    Recent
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
            <ul>
                {pages.slice(0, HOME_ENTRIES).map(page => (
                    <li key={page.path}>
                        <Link
                            href={page.path}
                            className="hover:bg-raise flex items-center gap-3 px-1 py-1.5 text-sm transition-colors">
                            <VisitedKindIcon kind={page.kind} />
                            <span className="min-w-0 flex-1">
                                {RecentlyVisited.displayTitle(page)}
                            </span>
                            <span className="text-subtle shrink-0 text-xs tabular-nums">
                                {formattedTimeSince(new Date(page.visitedAt), locale)}
                            </span>
                        </Link>
                    </li>
                ))}
            </ul>
        </section>
    )
}
