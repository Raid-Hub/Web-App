"use client"

import { type Collection } from "@discordjs/collection"
import { useMemo, useState, type KeyboardEvent } from "react"
import { useLocale } from "~/components/providers/LocaleManager"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { useSeasons } from "~/hooks/dexie"
import { ClearHeatMap } from "~/lib/activity/clearHeatMap"
import { getLocalDateKey } from "~/lib/activity/sessions"
import { cn } from "~/lib/tw"
import profileHistory from "~/messages/en/profile-history.json"
import { type RaidHubInstanceForPlayer } from "~/services/raidhub/types"

/** Dimmest to brightest. */
const SHADES = [
    "bg-[color-mix(in_oklab,var(--logo)_42%,var(--card))]",
    "bg-[color-mix(in_oklab,var(--logo)_70%,var(--card))]",
    "bg-logo",
    "bg-raidhub"
]

export const ActivityHeatMap = ({
    activities
}: {
    activities: Collection<string, RaidHubInstanceForPlayer>
}) => {
    const { t } = useTranslations("profile-history", profileHistory)
    const definitions = useSeasons()

    const seasons = useMemo(() => ClearHeatMap.bySeason(activities.values()), [activities])
    const shades = useMemo(
        () => ClearHeatMap.shades(seasons.flatMap(({ counts }) => [...counts.values()])),
        [seasons]
    )
    const definitionOf = (season: number) => definitions?.find(d => d.seasonNumber === season)

    return (
        <div className="flex flex-wrap items-stretch gap-3">
            {ClearHeatMap.grids(seasons, definitionOf).map(({ season, counts, days }) => {
                const name = definitionOf(season)?.displayProperties.name
                return (
                    <SeasonHeatMap
                        key={season}
                        name={name ? name : t("heatMap.season", { number: season })}
                        days={days}
                        counts={counts}
                        shades={shades}
                    />
                )
            })}
        </div>
    )
}

const SeasonHeatMap = ({
    name,
    days,
    counts,
    shades
}: {
    name: string
    days: readonly Date[]
    counts: ReadonlyMap<string, number>
    shades: readonly number[]
}) => {
    const { locale } = useLocale()
    const { t } = useTranslations("profile-history", profileHistory)
    const [active, setActive] = useState<number | null>(null)
    const [focusable, setFocusable] = useState(() =>
        days.findLastIndex(date => counts.has(getLocalDateKey(date)))
    )

    const dayFormat = new Intl.DateTimeFormat(locale, { dateStyle: "medium" })
    const monthFormat = new Intl.DateTimeFormat(locale, { month: "short" })
    const offset = days[0].getDay()
    const column = (index: number) => Math.floor((offset + index) / 7) + 1
    const clears = (count: number) => `${count.toLocaleString(locale)} ${t("stats.clears")}`
    const label = (index: number) =>
        `${dayFormat.format(days[index])} · ${clears(counts.get(getLocalDateKey(days[index])) ?? 0)}`
    // The busiest shade is always the brightest, however few shades the counts split into
    const colorOf = (level: number) =>
        level ? SHADES[level + SHADES.length - 1 - shades.length] : "bg-foreground/[0.06]"
    // A month that starts in the last weeks of the one before it has no room for both names
    const months = days
        .map((date, index) => ({ date, index }))
        .filter(({ date, index }) => index === 0 || date.getDate() === 1)
        .filter(({ index }, i, all) => !all[i + 1] || column(all[i + 1].index) - column(index) > 2)

    const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
        const step = { ArrowLeft: -7, ArrowRight: 7, ArrowUp: -1, ArrowDown: 1 }[event.key]
        if (!step) return

        event.preventDefault()
        event.currentTarget.querySelector<HTMLElement>(`[data-day="${focusable + step}"]`)?.focus()
    }

    return (
        <section className="border-line bg-panel flex max-w-full min-w-0 flex-col gap-2 border p-3">
            <div className="flex flex-col">
                <h3 className="w-0 min-w-full truncate text-sm font-semibold">{name}</h3>
                <p
                    className="text-muted-foreground w-0 min-w-full truncate text-xs tabular-nums"
                    aria-live="polite">
                    {active === null
                        ? clears([...counts.values()].reduce((sum, count) => sum + count, 0))
                        : label(active)}
                </p>
            </div>
            <div
                role="group"
                aria-label={name}
                onKeyDown={onKeyDown}
                onPointerLeave={() => setActive(null)}
                className="grid min-w-36 auto-cols-[minmax(0,0.75rem)] grid-rows-[repeat(8,auto)] gap-0.5">
                {months.map(({ date, index }) => (
                    <span
                        key={index}
                        aria-hidden="true"
                        style={{ gridColumnStart: column(index), gridRowStart: 1 }}
                        className="text-subtle w-0 text-[0.625rem] leading-4 whitespace-nowrap">
                        {monthFormat.format(date)}
                    </span>
                ))}
                {days.map((date, index) => (
                    <button
                        key={index}
                        type="button"
                        data-day={index}
                        tabIndex={index === focusable ? 0 : -1}
                        aria-label={label(index)}
                        onClick={() => setActive(index)}
                        onFocus={() => {
                            setFocusable(index)
                            setActive(index)
                        }}
                        onBlur={() => setActive(null)}
                        onPointerEnter={() => setActive(index)}
                        style={{ gridColumnStart: column(index), gridRowStart: date.getDay() + 2 }}
                        className={cn(
                            "hover:outline-foreground focus-visible:outline-foreground aspect-square w-full rounded-[2px] hover:outline focus-visible:outline-2",
                            colorOf(
                                ClearHeatMap.level(counts.get(getLocalDateKey(date)) ?? 0, shades)
                            )
                        )}
                    />
                ))}
            </div>
        </section>
    )
}
