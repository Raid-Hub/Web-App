"use client"

import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { useGetCharacterClass } from "~/hooks/pgcr/useCharacterClass"
import profileRaids from "~/messages/en/profile-raids.json"
import { Skeleton } from "~/shad/skeleton"
import { useRaidCardContext } from "../RaidCardContext"

export const WeeklyClears = ({ compact = false }: { compact?: boolean }) => {
    const { weeklyClears, isLoadingWeeklyClears } = useRaidCardContext()
    const { t } = useTranslations("profile-raids", profileRaids)
    const getCharacterClass = useGetCharacterClass()

    if (!isLoadingWeeklyClears && !weeklyClears) return null

    const entries = weeklyClears ?? []
    return (
        <div
            aria-label={t("card.weeklyClears")}
            role="group"
            className={
                compact
                    ? "text-subtle flex items-center gap-1.5 text-[10px] font-semibold tracking-wider uppercase"
                    : "border-line flex items-center justify-between gap-2 border-t py-2"
            }>
            {!compact && (
                <span className="text-subtle text-xs font-semibold tracking-wider uppercase">
                    {t("card.weeklyClears")}
                </span>
            )}
            {compact && <span>{t("card.weeklyShort")}</span>}
            {isLoadingWeeklyClears ? (
                <Skeleton className={compact ? "h-3 w-16" : "h-4 w-20"} />
            ) : (
                <span className="flex items-center gap-2">
                    {entries.map(entry => {
                        const [Icon, className] = getCharacterClass(entry.classHash)
                        const label = t("card.characterWeeklyClears", {
                            className,
                            count: entry.clears
                        })

                        return (
                            <span
                                key={entry.characterId}
                                aria-label={label}
                                title={label}
                                className="text-subtle inline-flex items-center gap-0.5 text-xs">
                                <Icon aria-hidden="true" className="size-3.5" />
                                <span className="tabular-nums">{entry.clears}</span>
                            </span>
                        )
                    })}
                </span>
            )}
        </div>
    )
}
