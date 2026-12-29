"use client"

import { type Collection } from "@discordjs/collection"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { useMemo, useState } from "react"
import { useLocale } from "~/components/providers/LocaleManager"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { countClearsByMonthDay } from "~/lib/activity/monthlyBreakdown"
import profileHistory from "~/messages/en/profile-history.json"
import { type RaidHubInstanceForPlayer } from "~/services/raidhub/types"
import { Button } from "~/shad/button"

/** Months since year zero, so months compare and step as integers. */
const monthNumber = (date: Date) => date.getFullYear() * 12 + date.getMonth()

export const MonthlyActivityBreakdown = ({
    activities
}: {
    activities: Collection<string, RaidHubInstanceForPlayer>
}) => {
    const { locale } = useLocale()
    const { t } = useTranslations("profile-history", profileHistory)
    const [selected, setSelected] = useState<number | null>(null)

    const activityList = useMemo(() => Array.from(activities.values()), [activities])
    const months = activityList
        .map(activity => new Date(activity.dateCompleted))
        .filter(date => date.getTime() <= Date.now())
        .map(monthNumber)
    const latest = months.reduce((a, b) => Math.max(a, b), months[0] ?? monthNumber(new Date()))
    const earliest = months.reduce((a, b) => Math.min(a, b), latest)
    const current = Math.min(latest, Math.max(earliest, selected ?? latest))
    const year = Math.floor(current / 12)
    const monthIndex = current % 12

    const counts = useMemo(
        () => countClearsByMonthDay(activityList, year, monthIndex),
        [activityList, year, monthIndex]
    )
    const total = Array.from(counts.values()).reduce((sum, count) => sum + count, 0)
    const firstWeekday = new Date(year, monthIndex, 1).getDay()
    const daysInMonth = new Date(year, monthIndex + 1, 0).getDate()
    const monthLabel = new Intl.DateTimeFormat(locale, {
        month: "long",
        year: "numeric"
    }).format(new Date(year, monthIndex, 1))
    const weekdayFormat = new Intl.DateTimeFormat(locale, { weekday: "narrow" })

    return (
        <section className="flex w-full max-w-md flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
                <Button
                    variant="ghost"
                    size="icon"
                    aria-label={t("breakdown.previousMonth")}
                    disabled={current <= earliest}
                    onClick={() => setSelected(current - 1)}>
                    <ChevronLeft />
                </Button>
                <h3 className="text-center text-sm font-semibold">
                    {monthLabel} · {total.toLocaleString(locale)} {t("stats.clears")}
                </h3>
                <Button
                    variant="ghost"
                    size="icon"
                    aria-label={t("breakdown.nextMonth")}
                    disabled={current >= latest}
                    onClick={() => setSelected(current + 1)}>
                    <ChevronRight />
                </Button>
            </div>
            <div className="grid grid-cols-7 gap-1 text-center tabular-nums">
                {Array.from({ length: 7 }, (_, day) => (
                    <div key={day} className="text-muted-foreground text-xs">
                        {weekdayFormat.format(new Date(2023, 0, day + 1))}
                    </div>
                ))}
                {Array.from({ length: firstWeekday }, (_, day) => (
                    <div key={`empty-${day}`} aria-hidden="true" />
                ))}
                {Array.from({ length: daysInMonth }, (_, index) => {
                    const day = index + 1
                    const count = counts.get(day)

                    return (
                        <div
                            key={day}
                            className="border-line bg-card/40 flex min-h-12 flex-col items-center border p-1">
                            <time
                                className="text-muted-foreground text-xs"
                                dateTime={`${year}-${String(monthIndex + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`}>
                                {day}
                            </time>
                            {count && (
                                <span className="text-base font-semibold">
                                    {count.toLocaleString(locale)}
                                </span>
                            )}
                        </div>
                    )
                })}
            </div>
        </section>
    )
}
