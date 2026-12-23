"use client"

import { useEffect, useMemo, useState } from "react"
import { useRaidCardContext } from "~/components/profile/raids/RaidCardContext"
import { useRaidHubManifest } from "~/components/providers/RaidHubManifestManager"
import { basicActivityFilter } from "~/hooks/profile/useRaidTags"
import { GOAL_TIER_LABELS, PbGoals } from "~/lib/profile/pbGoals"
import { APPEARANCE_CHANGED_EVENT, AppearanceSettings } from "~/lib/storage/appearanceSettings"
import { cn } from "~/lib/tw"

export default function RaidGoals() {
    const { activities, raidId } = useRaidCardContext()
    const { elevatedDifficulties } = useRaidHubManifest()
    const [goals, setGoals] = useState<Readonly<Record<string, number>>>({})

    useEffect(() => {
        const sync = () => setGoals(AppearanceSettings.read().pbGoals)
        sync()
        window.addEventListener(APPEARANCE_CHANGED_EVENT, sync)
        return () => window.removeEventListener(APPEARANCE_CHANGED_EVENT, sync)
    }, [])

    const rows = useMemo(() => {
        const eligible = activities?.filter(basicActivityFilter).values() ?? []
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
                                {GOAL_TIER_LABELS[row.tier]} ·{" "}
                                {row.size === 1 ? "Solo" : `${row.size} players`}
                            </span>
                            <span className={cn("font-semibold", met && "text-status-success")}>
                                {met ? "Goal met" : "Your goal"}{" "}
                                <span className="tabular-nums">
                                    {PbGoals.formatTime(row.seconds)}
                                </span>
                            </span>
                        </div>
                        <div
                            role="progressbar"
                            aria-label="Best clear against your goal"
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
                                ? "No matching clear yet"
                                : met
                                  ? `Best ${PbGoals.formatTime(row.best)}`
                                  : `Best ${PbGoals.formatTime(row.best)}, ${PbGoals.formatTime(row.best - row.seconds)} to go`}
                        </p>
                    </li>
                )
            })}
        </ul>
    )
}
