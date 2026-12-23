"use client"

import { useEffect, useMemo, useState } from "react"
import { useRaidCardContext } from "~/components/profile/raids/RaidCardContext"
import { useRaidHubManifest } from "~/components/providers/RaidHubManifestManager"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { RaidTags } from "~/lib/profile/RaidTags"
import { PbGoals, type GoalTier } from "~/lib/profile/pbGoals"
import { APPEARANCE_CHANGED_EVENT, AppearanceSettings } from "~/lib/storage/appearanceSettings"
import { cn } from "~/lib/tw"
import profileRaids from "~/messages/en/profile-raids.json"

const TIER_LABEL_KEYS = {
    normal: "goals.tier.normal",
    master: "goals.tier.master"
} as const satisfies Record<GoalTier, keyof typeof profileRaids>

export default function RaidGoals() {
    const { activities, raidId } = useRaidCardContext()
    const { elevatedDifficulties } = useRaidHubManifest()
    const { t, rich } = useTranslations("profile-raids", profileRaids)
    const [goals, setGoals] = useState<Readonly<Record<string, number>>>({})

    useEffect(() => {
        const sync = () => setGoals(AppearanceSettings.read().pbGoals)
        sync()
        window.addEventListener(APPEARANCE_CHANGED_EVENT, sync)
        return () => window.removeEventListener(APPEARANCE_CHANGED_EVENT, sync)
    }, [])

    const rows = useMemo(() => {
        const eligible = activities?.filter(RaidTags.isEligible).values() ?? []
        const clears = Array.from(eligible)
        return PbGoals.forRaid(goals, raidId).map(goal => ({
            ...goal,
            best: PbGoals.bestMatching(clears, goal, elevatedDifficulties)
        }))
    }, [activities, goals, raidId, elevatedDifficulties])

    if (!activities || rows.length === 0) return null

    return (
        <ul className="border-line space-y-3 border-t p-4">
            {rows.map(row => {
                const met = row.best !== null && row.best <= row.seconds
                const fill = row.best === null ? 0 : Math.min(100, (row.seconds / row.best) * 100)
                return (
                    <li key={`${row.tier}:${row.size}`} className="space-y-1">
                        <div className="flex items-baseline justify-between gap-2 text-xs">
                            <span className="text-subtle font-semibold tracking-wider uppercase">
                                {t("goals.heading", {
                                    tier: t(TIER_LABEL_KEYS[row.tier]),
                                    size:
                                        row.size === 1
                                            ? t("goals.solo")
                                            : t("goals.players", { count: row.size })
                                })}
                            </span>
                            <span className={cn("font-semibold", met && "text-status-success")}>
                                {rich(met ? "goals.met" : "goals.yours", {
                                    time: (
                                        <span className="tabular-nums">
                                            {PbGoals.formatTime(row.seconds)}
                                        </span>
                                    )
                                })}
                            </span>
                        </div>
                        <div
                            role="progressbar"
                            aria-label={t("goals.progressLabel")}
                            aria-valuemin={0}
                            aria-valuemax={100}
                            aria-valuenow={Math.round(fill)}
                            data-goal-met={met}
                            className="bg-raise h-1.5 w-full overflow-hidden">
                            <div
                                className={cn(
                                    "h-full",
                                    met ? "bg-status-success" : "bg-foreground/50"
                                )}
                                style={{ width: `${fill}%` }}
                            />
                        </div>
                        <p className="text-subtle text-xs tabular-nums">
                            {row.best === null
                                ? t("goals.noClear")
                                : met
                                  ? t("goals.best", { time: PbGoals.formatTime(row.best) })
                                  : t("goals.bestRemaining", {
                                        time: PbGoals.formatTime(row.best),
                                        remaining: PbGoals.formatTime(row.best - row.seconds)
                                    })}
                        </p>
                    </li>
                )
            })}
        </ul>
    )
}
