"use client"

import { History } from "lucide-react"
import { useEffect, useState } from "react"
import Link from "~/components/Link"
import { useLocale } from "~/components/providers/LocaleManager"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { formattedTimeSince } from "~/lib/presentation/dates"
import {
    RecentlyVisited,
    type VisitedPage,
    type VisitedVisual
} from "~/lib/storage/recentlyVisited"
import recentlyVisited from "~/messages/en/recently-visited.json"
import { VisitedEntryIcon } from "./VisitedEntryIcon"

export const HomeRecentlyVisited = () => {
    const { locale } = useLocale()
    const { t } = useTranslations("recently-visited", recentlyVisited)
    const [pages, setPages] = useState<VisitedPage[]>([])
    const [visuals, setVisuals] = useState<Record<string, VisitedVisual>>({})

    useEffect(() => {
        setPages(RecentlyVisited.read())
        setVisuals(RecentlyVisited.readVisuals())
    }, [])

    if (!pages.length) return null

    return (
        <section aria-labelledby="home-recent" className="w-full max-w-xl">
            <div className="border-line mb-1 flex items-center justify-between border-b pb-1.5">
                <h2
                    id="home-recent"
                    className="text-subtle flex items-center gap-1.5 text-xs font-semibold tracking-wider uppercase">
                    <History className="size-3.5" />
                    {t("heading")}
                </h2>
                <button
                    type="button"
                    className="text-subtle hover:text-foreground text-xs transition-colors"
                    onClick={() => {
                        RecentlyVisited.clear()
                        setPages([])
                    }}>
                    {t("clear")}
                </button>
            </div>
            <ul>
                {pages.map(page => {
                    const visual = visuals[page.path]
                    return (
                        <li key={page.path}>
                            <Link
                                href={page.path}
                                className="hover:bg-raise grid grid-cols-[1.5rem_minmax(0,1fr)_8rem] items-center gap-3 px-1 py-1.5 text-sm transition-colors">
                                <VisitedEntryIcon
                                    kind={page.kind}
                                    path={page.path}
                                    visual={visual}
                                />
                                <span className="min-w-0">
                                    {RecentlyVisited.displayTitle(page)}
                                    {visual?.type === "activity" && (
                                        <span className="text-subtle block text-xs">
                                            {RecentlyVisited.activityDetail(visual, locale, t)}
                                        </span>
                                    )}
                                </span>
                                <span className="text-subtle text-right text-xs tabular-nums">
                                    {formattedTimeSince(new Date(page.visitedAt), locale)}
                                </span>
                            </Link>
                        </li>
                    )
                })}
            </ul>
        </section>
    )
}
