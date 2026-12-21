"use client"

import { ChevronDown } from "lucide-react"

import { useState } from "react"

import { CloudflareActivitySplash } from "~/components/CloudflareImage"

import { useActivityDisplayParts } from "~/hooks/useActivityDisplayParts"

import { getActivityClusterStats, type ActivityCluster } from "~/lib/activity/sessions"

import { cn } from "~/lib/tw"

import { secondsToHMS } from "~/util/presentation/formatting"

import { ActivityAttemptRow } from "./ActivityAttemptRow"

import { ClusterGuardians } from "./ClusterGuardians"

export const ActivityClusterBlock = ({
    cluster,

    profileMembershipIds
}: {
    cluster: ActivityCluster

    profileMembershipIds: readonly string[]
}) => {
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
        <div>
            <button
                type="button"
                onClick={() => setExpanded(value => !value)}
                className="hover:bg-raidhub/5 focus-visible:ring-ring flex w-full items-start gap-3 px-4 py-3 text-left transition-colors focus-visible:ring-2 focus-visible:outline-none">
                <ClusterThumb activityId={cluster.activityId} versionId={cluster.versionId} />

                <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0 flex-1">
                            <div className="flex min-w-0 flex-wrap items-center gap-2">
                                <h5 className="truncate text-sm font-semibold">
                                    {display?.title ?? "Unknown Activity"}
                                </h5>

                                {display?.versionLabel && (
                                    <span className="text-muted-foreground shrink-0 text-xs">
                                        {display.versionLabel}
                                    </span>
                                )}
                            </div>

                            <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1">
                                <ClusterStatPill label="attempts" value={stats.attempts} />

                                <ClusterStatPill label="clears" value={stats.clears} />

                                {stats.bestClear && (
                                    <ClusterStatPill
                                        label="best"
                                        value={secondsToHMS(stats.bestClear.duration, false)}
                                    />
                                )}
                            </div>

                            <ClusterGuardians
                                cluster={cluster}
                                profileMembershipIds={profileMembershipIds}
                                className="mt-2"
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
                <div className="divide-line border-line bg-background/40 divide-y border-t">
                    {cluster.activities.map(activity => (
                        <ActivityAttemptRow key={activity.instanceId} activity={activity} />
                    ))}
                </div>
            )}
        </div>
    )
}

const ClusterStatPill = ({ label, value }: { label: string; value: string | number }) => (
    <span className="inline-flex items-center gap-1 text-sm tabular-nums">
        <span className="text-subtle">{label}</span>

        <span className="text-foreground">{value}</span>
    </span>
)

const ClusterThumb = ({ activityId, versionId }: { activityId: number; versionId: number }) => (
    <div className="border-line relative size-11 shrink-0 overflow-hidden border sm:size-12">
        <CloudflareActivitySplash
            activityId={activityId}
            versionId={versionId}
            alt=""
            fill
            className="object-cover brightness-[0.85]"
        />

        <div className="to-background/55 absolute inset-0 bg-gradient-to-br from-transparent via-transparent" />
    </div>
)
