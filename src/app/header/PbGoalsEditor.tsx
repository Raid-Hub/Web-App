"use client"

import { useState } from "react"
import { useRaidHubManifest } from "~/components/providers/RaidHubManifestManager"
import { Button } from "~/components/ui/button"
import { Input } from "~/components/ui/input"
import {
    GOAL_FIRETEAM_SIZES,
    GOAL_TIERS,
    GOAL_TIER_LABELS,
    PbGoals,
    type GoalFireteamSize,
    type GoalTier
} from "~/lib/profile/pbGoals"
import { AppearanceSettings, type Appearance } from "~/lib/storage/appearanceSettings"

const SELECT_CLASS = "border-line bg-background w-full border p-2 text-sm"

export default function PbGoalsEditor(props: {
    settings: Appearance
    onChange: (next: Appearance) => void
}) {
    const { listedRaidIds, getActivityDefinition } = useRaidHubManifest()
    const raidName = (id: number) => getActivityDefinition(id)?.name ?? String(id)

    const [raidId, setRaidId] = useState<number>(listedRaidIds[0] ?? 0)
    const [tier, setTier] = useState<GoalTier>("normal")
    const [size, setSize] = useState<GoalFireteamSize>(6)
    const [time, setTime] = useState("")

    const seconds = PbGoals.parseTime(time)
    const entries = listedRaidIds.flatMap(id =>
        PbGoals.forRaid(props.settings.pbGoals, id).map(goal => ({ raidId: id, ...goal }))
    )

    return (
        <section aria-labelledby="appearance-goals" className="space-y-2">
            <div className="flex items-center justify-between">
                <h3
                    id="appearance-goals"
                    className="text-subtle text-xs font-semibold tracking-wider uppercase">
                    Goal times
                </h3>
                <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    disabled={!entries.length}
                    onClick={() => props.onChange({ ...props.settings, pbGoals: {} })}>
                    Clear all
                </Button>
            </div>
            <div className="grid grid-cols-2 gap-2">
                <select
                    aria-label="Raid"
                    className={`${SELECT_CLASS} col-span-2`}
                    value={raidId}
                    onChange={event => setRaidId(Number(event.target.value))}>
                    {listedRaidIds.map(id => (
                        <option key={id} value={id}>
                            {raidName(id)}
                        </option>
                    ))}
                </select>
                <select
                    aria-label="Goal tier"
                    className={SELECT_CLASS}
                    value={tier}
                    onChange={event =>
                        setTier(GOAL_TIERS.find(t => t === event.target.value) ?? "normal")
                    }>
                    {GOAL_TIERS.map(t => (
                        <option key={t} value={t}>
                            {GOAL_TIER_LABELS[t]}
                        </option>
                    ))}
                </select>
                <select
                    aria-label="Goal fireteam size"
                    className={SELECT_CLASS}
                    value={size}
                    onChange={event =>
                        setSize(
                            GOAL_FIRETEAM_SIZES.find(s => s === Number(event.target.value)) ?? 6
                        )
                    }>
                    {GOAL_FIRETEAM_SIZES.map(s => (
                        <option key={s} value={s}>
                            {s === 1 ? "Solo" : `${s} players`}
                        </option>
                    ))}
                </select>
                <Input
                    aria-label="Goal clear time"
                    placeholder="Time, like 19:30 or 1:05:09"
                    inputMode="numeric"
                    value={time}
                    aria-invalid={time !== "" && seconds === null}
                    onChange={event => setTime(event.target.value)}
                />
                <Button
                    type="button"
                    disabled={seconds === null}
                    onClick={() => {
                        if (seconds === null) return
                        props.onChange(
                            AppearanceSettings.withPbGoal(
                                props.settings,
                                raidId,
                                tier,
                                size,
                                seconds
                            )
                        )
                        setTime("")
                    }}>
                    Set goal
                </Button>
            </div>
            {entries.length > 0 && (
                <ul className="space-y-1">
                    {entries.map(entry => (
                        <li
                            key={PbGoals.key(entry.raidId, entry.tier, entry.size)}
                            className="flex items-center gap-2 text-sm">
                            <span className="min-w-0 flex-1 truncate">
                                {raidName(entry.raidId)} · {GOAL_TIER_LABELS[entry.tier]} ·{" "}
                                {entry.size === 1 ? "Solo" : `${entry.size} players`}
                            </span>
                            <span className="font-semibold tabular-nums">
                                {PbGoals.formatTime(entry.seconds)}
                            </span>
                            <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                aria-label={`Remove ${raidName(entry.raidId)} ${GOAL_TIER_LABELS[entry.tier]} ${entry.size} player goal`}
                                onClick={() =>
                                    props.onChange(
                                        AppearanceSettings.withoutPbGoal(
                                            props.settings,
                                            entry.raidId,
                                            entry.tier,
                                            entry.size
                                        )
                                    )
                                }>
                                Remove
                            </Button>
                        </li>
                    ))}
                </ul>
            )}
            <p className="text-subtle text-xs">
                Shown on each raid card against the best clear of that tier and fireteam size on
                whichever profile you open.
            </p>
        </section>
    )
}
