"use client"

import { type Collection } from "@discordjs/collection"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { useMemo, useState } from "react"
import { useLocale } from "~/components/providers/LocaleManager"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { countActivitiesByMonthDay } from "~/lib/activity/monthlyBreakdown"
import profileHistory from "~/messages/en/profile-history.json"
import { type RaidHubInstanceForPlayer } from "~/services/raidhub/types"
import { Button } from "~/shad/button"

export const MonthlyActivityBreakdown = ({
    activities
}: {
    activities: Collection<string, RaidHubInstanceForPlayer>
}) => {
    const { locale } = useLocale()
    const { t } = useTranslations("profile-history", profileHistory)
    const [selectedMonth, setSelectedMonth] = useState<Date | null>(null)

    const activityList = useMemo(() => Array.from(activities.values()), [activities])
    const activityDates = useMemo(
        () =>
            activityList
                .map(activity => new Date(activity.dateCompleted))
                .filter(date => Number.isFinite(date.getTime()) && date.getTime() <= Date.now()),
        [activityList]
    )
    const earliestActivity = activityDates.reduce(
        (earliest, date) => (date < earliest ? date : earliest),
        activityDates[0] ?? new Date()
    )
    const latestActivity = activityDates.reduce(
        (latest, date) => (date > latest ? date : latest),
        activityDates[0] ?? new Date()
    )
    const earliestMonth = earliestActivity.getFullYear() * 12 + earliestActivity.getMonth()
    const latestMonth = latestActivity.getFullYear() * 12 + latestActivity.getMonth()
    const selectedMonthNumber = selectedMonth
        ? selectedMonth.getFullYear() * 12 + selectedMonth.getMonth()
        : latestMonth
    const month =
        selectedMonthNumber >= earliestMonth && selectedMonthNumber <= latestMonth
            ? (selectedMonth ?? latestActivity)
            : latestActivity
    const year = month.getFullYear()
    const monthIndex = month.getMonth()
    const counts = useMemo(
        () => countActivitiesByMonthDay(activityList, year, monthIndex),
        [activityList, year, monthIndex]
    )
    const firstWeekday = new Date(year, monthIndex, 1).getDay()
    const daysInMonth = new Date(year, monthIndex + 1, 0).getDate()
    const monthLabel = new Intl.DateTimeFormat(locale, {
        month: "long",
        year: "numeric"
    }).format(month)
    const weekdayLabels = Array.from({ length: 7 }, (_, day) =>
        new Intl.DateTimeFormat(locale, { weekday: "short" }).format(new Date(2023, 0, day + 1))
    )
    const canGoToPreviousMonth =
        year > earliestActivity.getFullYear() ||
        (year === earliestActivity.getFullYear() && monthIndex > earliestActivity.getMonth())
    const canGoToNextMonth =
        year < latestActivity.getFullYear() ||
        (year === latestActivity.getFullYear() && monthIndex < latestActivity.getMonth())

    const changeMonth = (amount: number) => {
        setSelectedMonth(new Date(year, monthIndex + amount, 1))
    }

    return (
        <section className="border-line bg-card/40 flex flex-col gap-4 border p-4">
            <div className="flex items-center justify-between gap-2">
                <Button
                    variant="ghost"
                    size="icon"
                    aria-label={t("breakdown.previousMonth")}
                    disabled={!canGoToPreviousMonth}
                    onClick={() => changeMonth(-1)}>
                    <ChevronLeft />
                </Button>
                <h3 className="text-lg font-semibold capitalize">{monthLabel}</h3>
                <Button
                    variant="ghost"
                    size="icon"
                    aria-label={t("breakdown.nextMonth")}
                    disabled={!canGoToNextMonth}
                    onClick={() => changeMonth(1)}>
                    <ChevronRight />
                </Button>
            </div>
            <div className="grid grid-cols-7 gap-1 text-center">
                {weekdayLabels.map((label, index) => (
                    <div
                        key={`${label}-${index}`}
                        className="text-muted-foreground px-1 py-2 text-xs font-medium">
                        {label}
                    </div>
                ))}
                {Array.from({ length: firstWeekday }, (_, day) => (
                    <div key={`empty-${day}`} aria-hidden="true" />
                ))}
                {Array.from({ length: daysInMonth }, (_, index) => {
                    const day = index + 1
                    const count = counts.get(day) ?? 0

                    return (
                        <div
                            key={day}
                            className="border-line bg-background flex min-h-14 flex-col items-center justify-center gap-1 border p-1 text-sm">
                            <time
                                dateTime={`${year}-${String(monthIndex + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`}>
                                {day}
                            </time>
                            <span className="text-muted-foreground text-xs">
                                {count.toLocaleString(locale)} {t("breakdown.raids")}
                            </span>
                        </div>
                    )
                })}
            </div>
        </section>
    )
}
