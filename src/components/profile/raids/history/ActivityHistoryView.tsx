"use client"

import { type Collection } from "@discordjs/collection"
import { memo } from "react"
import { useLocale } from "~/components/providers/LocaleManager"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { useActivitySessions } from "~/hooks/useActivitySessions"
import { parseLocalDateKey } from "~/lib/activity/sessions"
import { formattedTimeSince, toCustomDateString } from "~/lib/presentation/dates"
import profileHistory from "~/messages/en/profile-history.json"
import { type RaidHubInstanceForPlayer } from "~/services/raidhub/types"
import { Button } from "~/shad/button"
import { ClusterGuardianFetchBudgetProvider } from "./ClusterGuardianFetchBudget"
import { PlaySessionBlock } from "./PlaySessionBlock"

export const ActivityHistoryView = memo(
    ({
        activities,
        visibleSessionCount,
        onLoadMore,
        isLoading,
        profileMembershipIds,
        isFilteredOut
    }: {
        activities: Collection<string, RaidHubInstanceForPlayer>
        visibleSessionCount: number
        onLoadMore: () => void
        isLoading: boolean
        profileMembershipIds: readonly string[]
        isFilteredOut: boolean
    }) => {
        const { dayGroups, hasMore } = useActivitySessions(activities, visibleSessionCount)
        const { locale } = useLocale()
        const { t } = useTranslations("profile-history", profileHistory)

        if (activities.size === 0 && !isLoading) {
            return (
                <div className="border-line bg-card/40 text-muted-foreground border px-4 py-10 text-center text-sm">
                    {t(isFilteredOut ? "noMatches" : "empty")}
                </div>
            )
        }

        return (
            <ClusterGuardianFetchBudgetProvider>
                <div className="flex w-full flex-col gap-4">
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
                </div>
            </ClusterGuardianFetchBudgetProvider>
        )
    }
)

ActivityHistoryView.displayName = "ActivityHistoryView"
