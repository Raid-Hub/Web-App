"use client"

import { useEffect, useRef } from "react"
import Link from "~/components/Link"
import { useLocale } from "~/components/providers/LocaleManager"
import { useFormatLocale, useTranslations } from "~/components/providers/SiteLanguageProvider"
import { useQueryParams } from "~/hooks/util/useQueryParams"
import { formattedNumber, secondsToYDHMS, truncatedNumber } from "~/lib/presentation/formatting"
import { cn } from "~/lib/tw"
import leaderboards from "~/messages/en/leaderboards.json"
import { type LeaderboardEntry } from "./LeaderboardEntries"
import { LeaderboardEntryPlayerComponent } from "./LeaderboardEntryPlayer"

export const LeaderboardEntryComponent = ({
    placementIcon,
    isTargetted,
    valueFormat,
    ...entry
}: LeaderboardEntry & {
    isTargetted: boolean
    placementIcon?: JSX.Element
}) => {
    const formatLocale = useFormatLocale()
    const { remove } = useQueryParams<{
        position: string
    }>()
    const { locale } = useLocale()
    const { t } = useTranslations("leaderboards", leaderboards)
    const value =
        valueFormat === "duration"
            ? secondsToYDHMS(entry.value, 3, formatLocale)
            : formattedNumber(entry.value, locale, 3)

    const rowRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        if (isTargetted && rowRef.current && rowRef.current.getBoundingClientRect().width > 0) {
            rowRef.current.scrollIntoView({
                behavior: "smooth",
                inline: "center",
                block: "center"
            })
        }
    }, [isTargetted, remove])

    return (
        <div
            ref={rowRef}
            className={cn(
                "border-line hover:bg-raise relative flex w-full break-inside-avoid items-center gap-4 border-b px-3 py-2 transition-colors",
                isTargetted && "bg-muted"
            )}>
            {entry.url && (
                <Link
                    href={entry.url}
                    target={entry.url.startsWith("/") ? undefined : "_blank"}
                    aria-label={t("entry.viewDetails", { value })}
                    className="absolute inset-0"
                />
            )}

            <div
                className={cn(
                    "pointer-events-none flex w-10 shrink-0 items-center text-sm tabular-nums",
                    entry.rank <= 3 ? "text-raidhub font-semibold" : "text-subtle"
                )}>
                {placementIcon ?? truncatedNumber(entry.rank, locale)}
            </div>

            <div className="pointer-events-none min-w-0 flex-1">
                {entry.type === "player" ? (
                    <LeaderboardEntryPlayerComponent {...entry.player} />
                ) : (
                    <div className="grid w-full gap-x-4 gap-y-1 sm:grid-cols-3 2xl:grid-cols-6">
                        {entry.team.map(player => (
                            <LeaderboardEntryPlayerComponent key={player.id} {...player} />
                        ))}
                    </div>
                )}
            </div>

            <div className="pointer-events-none flex min-w-24 shrink-0 items-center justify-end text-sm tabular-nums">
                {value}
            </div>
        </div>
    )
}
