"use client"

import { type Collection } from "@discordjs/collection"
import { useMemo, useState, type KeyboardEvent } from "react"
import { useLocale } from "~/components/providers/LocaleManager"
import { useRaidHubManifest } from "~/components/providers/RaidHubManifestManager"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { useActivityModeDefinition } from "~/hooks/dexie"
import { RaidHeatMap, type DayTally } from "~/lib/activity/raidHeatMap"
import { bungieIconUrl } from "~/lib/destiny"
import { secondsToYDHMS } from "~/lib/presentation/formatting"
import { cn } from "~/lib/tw"
import profileHistory from "~/messages/en/profile-history.json"
import { type HistoryStatus } from "~/services/raidhub/HistoryPages"
import { type RaidHubInstanceForPlayer } from "~/services/raidhub/types"
import { Skeleton } from "~/shad/skeleton"

/** The name of a grid date, which is midnight UTC of its raid day. */
const keyOf = (date: Date) => date.toISOString().slice(0, 10)

const RAID_MODE_HASH = 2043403989

/** Extra pixels that push each month apart from the one before it. */
const MONTH_SPACING = 6

/** Season ids that go by their expansion's name. */
const NAMED_BY_DLC = new Set([27, 28])

/** Dimmest to brightest. */
const SHADES = [
    "bg-[color-mix(in_oklab,var(--logo)_42%,var(--card))]",
    "bg-[color-mix(in_oklab,var(--logo)_70%,var(--card))]",
    "bg-logo",
    "bg-raidhub"
]

export const ActivityHeatMap = ({
    activities,
    historyStatus
}: {
    activities: Collection<string, RaidHubInstanceForPlayer>
    historyStatus: HistoryStatus
}) => {
    const { t } = useTranslations("profile-history", profileHistory)
    const {
        listedRaidIds,
        pantheonIds,
        getActivityDefinition,
        seasons: published
    } = useRaidHubManifest()
    const raidIcon = useActivityModeDefinition(RAID_MODE_HASH)?.displayProperties.icon
    const releases = useMemo(
        () =>
            new Map(
                [...listedRaidIds, ...pantheonIds].flatMap(id => {
                    const raid = getActivityDefinition(id)
                    return raid?.releaseDate
                        ? [[RaidHeatMap.dayKey(Date.parse(raid.releaseDate)), raid.name] as const]
                        : []
                })
            ),
        [listedRaidIds, pantheonIds, getActivityDefinition]
    )

    const seasons = useMemo(() => RaidHeatMap.bySeason(activities.values()), [activities])
    const shades = useMemo(
        () =>
            RaidHeatMap.shades(
                seasons.flatMap(({ days }) =>
                    Array.from(days.values(), day => day.seconds).filter(Boolean)
                )
            ),
        [seasons]
    )
    const seasonOf = (season: number) => {
        const index = published.findIndex(({ id }) => id === season)
        return {
            name: NAMED_BY_DLC.has(season) ? published[index]?.dlc : published[index]?.name,
            startDate: published[index]?.startDate,
            endDate: published[index + 1]?.startDate
        }
    }

    // A partial history would show as days without clears
    if (historyStatus === "loading") return <Skeleton className="h-48 w-full" />
    if (historyStatus === "failed" || !seasons.length) {
        return (
            <p className="text-muted-foreground py-4 text-sm">
                {t(historyStatus === "failed" ? "heatMap.failed" : "empty")}
            </p>
        )
    }

    return (
        <div className="flex flex-wrap items-stretch gap-3">
            {/* Oldest first, so time reads the same way across cards as within them */}
            {RaidHeatMap.grids(seasons, seasonOf)
                .reverse()
                .map(({ season, days, dates }) => {
                    const { name } = seasonOf(season)
                    return (
                        <SeasonHeatMap
                            key={season}
                            name={name ? name : t("heatMap.season", { number: season })}
                            days={days}
                            dates={dates}
                            shades={shades}
                            releases={releases}
                            raidIcon={raidIcon}
                        />
                    )
                })}
        </div>
    )
}

const SeasonHeatMap = ({
    name,
    dates,
    days,
    shades,
    releases,
    raidIcon
}: {
    name: string
    dates: readonly Date[]
    days: ReadonlyMap<string, DayTally>
    shades: readonly number[]
    /** Raid and Pantheon names by the raid day they came out. */
    releases: ReadonlyMap<string, string>
    raidIcon: string | undefined
}) => {
    const { locale } = useLocale()
    const { t } = useTranslations("profile-history", profileHistory)
    const [active, setActive] = useState<number | null>(null)
    const [focusable, setFocusable] = useState(() =>
        dates.findLastIndex(date => days.has(keyOf(date)))
    )

    const dayFormat = new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeZone: "UTC" })
    const monthFormat = new Intl.DateTimeFormat(locale, { month: "short", timeZone: "UTC" })
    const tally = ({ seconds, clears }: DayTally) =>
        `${seconds ? secondsToYDHMS(seconds, 2) : "0m"} / ${clears.toLocaleString(locale)} ${t("stats.clears")}`
    const tallyOf = (date: Date) => days.get(keyOf(date)) ?? { seconds: 0, clears: 0 }
    const label = (index: number) =>
        [
            dayFormat.format(dates[index]),
            tally(tallyOf(dates[index])),
            releases.get(keyOf(dates[index]))
        ]
            .filter(Boolean)
            .join(" / ")
    // The busiest shade is always the brightest, however few shades the counts split into
    const colorOf = (level: number) =>
        level ? SHADES[level + SHADES.length - 1 - shades.length] : "bg-foreground/[0.06]"
    // Each month starts a column of its own, so no column holds days of two months
    const months = dates
        .map((date, index) => ({ date, index }))
        .filter(({ date, index }) => index === 0 || date.getUTCDate() === 1)
        .reduce<{ date: Date; index: number; start: number; width: number }[]>(
            (laid, { date, index }, i, all) => {
                const previous = laid.at(-1)
                const days = (all[i + 1]?.index ?? dates.length) - index
                return [
                    ...laid,
                    {
                        date,
                        index,
                        start: previous ? previous.start + previous.width : 1,
                        width: Math.ceil((date.getUTCDay() + days) / 7)
                    }
                ]
            },
            []
        )
    const cellOf = (index: number) => {
        const month = months.findLastIndex(m => m.index <= index)
        const { date, start, index: first } = months[month]
        return {
            month,
            column: start + Math.floor((date.getUTCDay() + index - first) / 7)
        }
    }
    // A year takes three columns, so it goes on the first month of that year with the room
    const yearLabels = new Map<number, number>()
    months.forEach(({ date, width }, i) => {
        if (!yearLabels.has(date.getUTCFullYear()) && (i === months.length - 1 || width > 2)) {
            yearLabels.set(date.getUTCFullYear(), i)
        }
    })

    const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
        const step = { ArrowLeft: -7, ArrowRight: 7, ArrowUp: -1, ArrowDown: 1 }[event.key]
        if (!step) return

        event.preventDefault()
        event.currentTarget.querySelector<HTMLElement>(`[data-day="${focusable + step}"]`)?.focus()
    }

    return (
        <section className="border-line bg-card/30 flex max-w-full min-w-0 flex-col gap-2 border p-3">
            <div className="flex flex-col">
                <h3 className="w-0 min-w-full truncate text-sm font-semibold">{name}</h3>
                <p
                    className="text-muted-foreground w-0 min-w-full truncate text-xs tabular-nums"
                    aria-live="polite">
                    {active === null
                        ? tally(
                              [...days.values()].reduce((sum, day) => ({
                                  seconds: sum.seconds + day.seconds,
                                  clears: sum.clears + day.clears
                              }))
                          )
                        : label(active)}
                </p>
            </div>
            <div
                role="group"
                aria-label={name}
                onKeyDown={onKeyDown}
                onPointerLeave={() => setActive(null)}
                style={{ paddingRight: (months.length - 1) * MONTH_SPACING }}
                className="grid min-w-36 auto-cols-[minmax(0,0.875rem)] grid-rows-[repeat(8,auto)] gap-0.5">
                {months.map(({ date, start }, i) => (
                    <span
                        key={start}
                        aria-hidden="true"
                        style={{
                            gridColumnStart: start,
                            gridRowStart: 1,
                            left: i * MONTH_SPACING
                        }}
                        className="text-subtle relative w-0 text-[0.625rem] leading-4 whitespace-nowrap">
                        {monthFormat.format(date)}
                        {yearLabels.get(date.getUTCFullYear()) === i &&
                            ` '${String(date.getUTCFullYear()).slice(2)}`}
                    </span>
                ))}
                {months.slice(1).map(({ start }, i) => (
                    <span
                        key={start}
                        aria-hidden="true"
                        style={{
                            gridColumnStart: start,
                            gridRow: "2 / span 7",
                            // Halfway across the gap that the spacing opens before this month
                            left: (i + 1) * MONTH_SPACING - MONTH_SPACING / 2 - 1.5
                        }}
                        className="bg-foreground/35 relative w-px"
                    />
                ))}
                {dates.map((date, index) => (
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
                        style={{
                            gridColumnStart: cellOf(index).column,
                            gridRowStart: date.getUTCDay() + 2,
                            left: cellOf(index).month * MONTH_SPACING
                        }}
                        className={cn(
                            "hover:outline-foreground focus-visible:outline-foreground relative aspect-square w-full rounded-[2px] hover:outline focus-visible:outline-2",
                            releases.has(keyOf(date)) && "ring-foreground/70 ring-1",
                            colorOf(RaidHeatMap.level(tallyOf(date).seconds, shades))
                        )}>
                        {raidIcon && releases.has(keyOf(date)) && (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                                src={bungieIconUrl(raidIcon)}
                                alt=""
                                // The symbol is white, so it turns black on the palest shade
                                className={cn(
                                    "absolute inset-0 size-full",
                                    RaidHeatMap.level(tallyOf(date).seconds, shades) ===
                                        shades.length
                                        ? "brightness-0"
                                        : "drop-shadow-[0_0_1px_black]"
                                )}
                            />
                        )}
                    </button>
                ))}
            </div>
        </section>
    )
}
