"use client"

import { ChevronDown } from "lucide-react"

import { useState } from "react"

import { CloudflareActivitySplash } from "~/components/CloudflareImage"
import { useFormatLocale, useTranslations } from "~/components/providers/SiteLanguageProvider"

import { useActivityDisplayParts } from "~/hooks/useActivityDisplayParts"

import { getActivityClusterStats, type ActivityCluster } from "~/lib/activity/sessions"

import { cn } from "~/lib/tw"
import profileHistory from "~/messages/en/profile-history.json"

import { Badge } from "~/shad/badge"

import { secondsToHMS } from "~/lib/presentation/formatting"

import { ActivityAttemptRow } from "./ActivityAttemptRow"

import { ClusterGuardians } from "./ClusterGuardians"

export const ActivityClusterBlock = ({
    cluster,

    profileMembershipIds
}: {
    cluster: ActivityCluster

    profileMembershipIds: readonly string[]
}) => {
    const formatLocale = useFormatLocale()
    const { t } = useTranslations("profile-history", profileHistory)

    const stats = getActivityClusterStats(cluster)

    const [expanded, setExpanded] = useState(false)

    const leadActivity = cluster.activities[0]

    const display = useActivityDisplayParts(
        leadActivity ?? {
            activityId: cluster.activityId,

            versionId: cluster.versionId,

            playerCount: 0,

            fresh: null,

            flawless: null,

            isContest: false,

            completed: false
        },

        {
            includeFresh: false,

            pantheonTitleStyle: "boss"
        }
    )

    if (!leadActivity) {
        return null
    }

    return (
        <div className="border-line bg-muted/15 overflow-hidden border">
            <button
                type="button"
                onClick={() => setExpanded(value => !value)}
                className="hover:bg-raise focus-visible:ring-ring flex w-full items-start gap-3 px-3 py-3 text-left transition-colors focus-visible:ring-2 focus-visible:outline-none">
                <ClusterThumb activityId={cluster.activityId} versionId={cluster.versionId} />

                <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0 flex-1">
                            <div className="flex min-w-0 flex-wrap items-center gap-2">
                                <h5 className="truncate text-sm font-semibold sm:text-base">
                                    {display?.title ?? t("unknownActivity")}
                                </h5>

                                {display?.versionLabel && (
                                    <Badge
                                        variant="outline"
                                        className="border-line bg-background/40 text-foreground h-5 shrink-0 px-1.5 py-0 text-[10px] font-medium">
                                        {display.versionLabel}
                                    </Badge>
                                )}
                            </div>

                            <div className="mt-2 flex flex-wrap items-center gap-1.5">
                                <ClusterStatPill
                                    label={t("stats.attempts")}
                                    value={stats.attempts}
                                />

                                <ClusterStatPill label={t("stats.clears")} value={stats.clears} />

                                {stats.bestClear && (
                                    <ClusterStatPill
                                        label={t("stats.best")}
                                        value={secondsToHMS(
                                            stats.bestClear.duration,
                                            false,
                                            formatLocale
                                        )}
                                    />
                                )}
                            </div>

                            <ClusterGuardians
                                cluster={cluster}
                                profileMembershipIds={profileMembershipIds}
                                className="mt-2.5"
                            />
                        </div>

                        <ChevronDown
                            className={cn(
                                "text-muted-foreground mt-1 size-4 shrink-0 transition-transform duration-200",

                                expanded && "rotate-180"
                            )}
                        />
                    </div>
                </div>
            </button>

            {expanded && (
                <div className="divide-line border-line divide-y border-t bg-black/20">
                    {cluster.activities.map(activity => (
                        <ActivityAttemptRow key={activity.instanceId} activity={activity} compact />
                    ))}
                </div>
            )}
        </div>
    )
}

const ClusterStatPill = ({ label, value }: { label: string; value: string | number }) => (
    <span className="border-line bg-muted/20 inline-flex items-center gap-1 border px-2 py-0.5 text-xs tabular-nums sm:text-sm">
        <span className="text-muted-foreground">{label}</span>

        <span className="text-foreground font-medium">{value}</span>
    </span>
)

const ClusterThumb = ({ activityId, versionId }: { activityId: number; versionId: number }) => (
    <div className="border-line relative size-11 shrink-0 overflow-hidden border sm:size-12">
        <CloudflareActivitySplash
            activityId={activityId}
            versionId={versionId}
            alt=""
            fill
            sizes="48px"
            className="object-cover brightness-[0.85]"
        />

        <div className="to-background/55 absolute inset-0 bg-gradient-to-br from-transparent via-transparent" />
    </div>
)
