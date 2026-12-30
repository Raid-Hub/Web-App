"use client"

import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { useGetCharacterClass } from "~/hooks/pgcr/useCharacterClass"
import profileRaids from "~/messages/en/profile-raids.json"
import { useRaidCardContext } from "../RaidCardContext"

export const WeeklyClears = ({ compact = false }: { compact?: boolean }) => {
    const { weeklyClears } = useRaidCardContext()
    const { t } = useTranslations("profile-raids", profileRaids)
    const getCharacterClass = useGetCharacterClass()

    if (!weeklyClears) return null

    return (
        <div
            aria-label={t("card.weeklyClears")}
            role="group"
            className={
                compact
                    ? "bg-background/80 text-subtle absolute top-2 right-2 flex items-center gap-1.5 rounded-sm px-1.5 py-1 text-[10px] font-semibold tracking-wider uppercase"
                    : "border-line flex flex-wrap items-center justify-between gap-x-2 gap-y-1 border-t py-2"
            }>
            {compact ? (
                <span>{t("card.weeklyShort")}</span>
            ) : (
                <span className="text-subtle text-xs font-semibold tracking-wider uppercase">
                    {t("card.weeklyClears")}
                </span>
            )}
            <span className="flex items-center gap-2">
                {weeklyClears.map(entry => {
                    const [Icon, className] = getCharacterClass(entry.classHash)
                    const label = t("card.characterWeeklyClears", {
                        className,
                        count: entry.clears
                    })

                    return (
                        <span
                            key={entry.characterId}
                            role="img"
                            aria-label={label}
                            title={label}
                            className="text-subtle inline-flex items-center gap-0.5 text-xs">
                            <Icon aria-hidden="true" className="size-3.5" />
                            <span className="tabular-nums">{entry.clears}</span>
                        </span>
                    )
                })}
            </span>
        </div>
    )
}
