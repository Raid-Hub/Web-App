"use client"

import { type Collection } from "@discordjs/collection"
import { memo, useState } from "react"
import { useLocale } from "~/components/providers/LocaleManager"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { useActivitySessions } from "~/hooks/useActivitySessions"
import { parseLocalDateKey } from "~/lib/activity/sessions"
import { formattedTimeSince, toCustomDateString } from "~/lib/presentation/dates"
import profileHistory from "~/messages/en/profile-history.json"
import { type HistoryStatus } from "~/services/raidhub/HistoryPages"
import { type RaidHubInstanceForPlayer } from "~/services/raidhub/types"
import { Button } from "~/shad/button"
import { Skeleton } from "~/shad/skeleton"
import { ActivityHeatMap } from "./ActivityHeatMap"
import { ClusterGuardianFetchBudgetProvider } from "./ClusterGuardianFetchBudget"
import { PlaySessionBlock } from "./PlaySessionBlock"

export const ActivityHistoryView = memo(
    ({
        activities,
        visibleSessionCount,
        onLoadMore,
        isLoading,
        historyStatus,
        profileMembershipIds
    }: {
        activities: Collection<string, RaidHubInstanceForPlayer>
        visibleSessionCount: number
        onLoadMore: () => void
        isLoading: boolean
        historyStatus: HistoryStatus
        profileMembershipIds: readonly string[]
    }) => {
        const { dayGroups, hasMore } = useActivitySessions(activities, visibleSessionCount)
        const { locale } = useLocale()
        const { t } = useTranslations("profile-history", profileHistory)
        const [view, setView] = useState<"timeline" | "heatMap">("timeline")

        if (activities.size === 0 && !isLoading) {
            return (
                <div className="border-line bg-card/40 text-muted-foreground border px-4 py-10 text-center text-sm">
                    {t("empty")}
                </div>
            )
        }

        return (
            <ClusterGuardianFetchBudgetProvider>
                <div className="flex w-full flex-col gap-4">
                    <div className="flex gap-2" role="group" aria-label={t("breakdown.views")}>
                        <Button
                            size="sm"
                            variant={view === "timeline" ? "secondary" : "ghost"}
                            aria-pressed={view === "timeline"}
                            onClick={() => setView("timeline")}>
                            {t("breakdown.timeline")}
                        </Button>
                        <Button
                            size="sm"
                            variant={view === "heatMap" ? "secondary" : "ghost"}
                            aria-pressed={view === "heatMap"}
                            onClick={() => setView("heatMap")}>
                            {t("breakdown.heatMap")}
                        </Button>
                    </div>

                    {view === "heatMap" ? (
                        // A partial history would show as days without clears
                        historyStatus === "loading" ? (
                            <Skeleton className="h-48 w-full" />
                        ) : historyStatus === "failed" ? (
                            <p className="text-muted-foreground py-4 text-sm">
                                {t("heatMap.failed")}
                            </p>
                        ) : (
                            <ActivityHeatMap activities={activities} />
                        )
                    ) : (
                        <>
                            {dayGroups.map(([dayKey, sessions]) => (
                                <section key={dayKey} className="flex flex-col gap-3">
                                    <div className="border-line flex flex-wrap items-baseline gap-x-3 gap-y-1 border-b pb-2">
                                        <h3 className="text-lg font-semibold">
                                            {toCustomDateString(parseLocalDateKey(dayKey), locale)}
                                        </h3>
                                        <span className="text-muted-foreground text-sm">
                                            {formattedTimeSince(parseLocalDateKey(dayKey), locale)}
                                        </span>
                                    </div>

                                    <div className="flex flex-col gap-3">
                                        {sessions.map(session => (
                                            <PlaySessionBlock
                                                key={session.id}
                                                session={session}
                                                profileMembershipIds={profileMembershipIds}
                                            />
                                        ))}
                                    </div>
                                </section>
                            ))}

                            {hasMore && (
                                <Button
                                    variant="outline"
                                    disabled={isLoading}
                                    onClick={onLoadMore}
                                    className="w-full sm:w-auto">
                                    {t("loadMore")}
                                </Button>
                            )}
                        </>
                    )}
                </div>
            </ClusterGuardianFetchBudgetProvider>
        )
    }
)

ActivityHistoryView.displayName = "ActivityHistoryView"
