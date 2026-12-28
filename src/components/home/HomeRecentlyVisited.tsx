"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { useLocale } from "~/components/providers/LocaleManager"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { formattedTimeSince } from "~/lib/presentation/dates"
import {
    RecentlyVisited,
    type VisitedPage,
    type VisitedVisual
} from "~/lib/storage/recentlyVisited"
import recentlyVisited from "~/messages/en/recently-visited.json"
import { SectionHeading } from "./SectionHeading"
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
        <section aria-labelledby="home-recent" className="w-full max-w-2xl">
            <SectionHeading
                id="home-recent"
                className="mb-1"
                action={
                    <button
                        type="button"
                        className="text-muted-foreground hover:text-foreground cursor-pointer text-sm transition-colors"
                        onClick={() => {
                            RecentlyVisited.clear()
                            setPages([])
                        }}>
                        {t("clear")}
                    </button>
                }>
                {t("heading")}
            </SectionHeading>
            <ul>
                {pages.map(page => {
                    const visual = visuals[page.path]
                    return (
                        <li key={page.path}>
                            <Link
                                href={page.path}
                                className="hover:bg-raise hover:border-foreground focus-visible:border-foreground grid grid-cols-[2rem_minmax(0,1fr)_auto] items-center gap-3 rounded-md border border-transparent px-2 py-1.5 text-sm outline-none">
                                <VisitedEntryIcon
                                    kind={page.kind}
                                    path={page.path}
                                    visual={visual}
                                />
                                <span className="min-w-0 font-medium">
                                    {RecentlyVisited.displayTitle(page)}
                                    {visual?.type === "activity" && (
                                        <span className="text-muted-foreground block text-xs font-normal">
                                            {RecentlyVisited.activityDetail(visual, locale, t)}
                                        </span>
                                    )}
                                </span>
                                <span className="text-muted-foreground text-xs tabular-nums">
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
