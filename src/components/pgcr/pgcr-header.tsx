"use client"

import { CheckCircle, Clock, MapPin, TriangleAlert, Users, XCircle } from "lucide-react"
import { usePGCRContext } from "~/hooks/pgcr/ClientStateManager"
import { getPgcrDisplayTitle } from "~/lib/pgcr/formatting"
import { formatTimeRangeTitle } from "~/lib/pgcr/time-range-title"
import { PageHeader } from "~/shad/page-header"
import { secondsToHMS } from "~/util/presentation/formatting"
import { CloudflareActivitySplash } from "../CloudflareImage"
import { PGCRDate } from "./pgcr-date"
import { PGCRFeats } from "./pgcr-feats"
import { PGCRMenu } from "./pgcr-menu"
import { PGCRTags } from "./pgcr-tags"

export const PGCRHeader = () => {
    const { data } = usePGCRContext()
    const startDate = new Date(data.dateStarted)
    const endDate = new Date(data.dateCompleted)
    const completedCount = data.players.reduce((acc, player) => +player.completed + acc, 0)

    return (
        <div className="border-line relative mb-6 overflow-hidden border">
            <div className="absolute inset-0">
                <CloudflareActivitySplash
                    activityId={data.activityId}
                    versionId={data.versionId}
                    alt=""
                    fill
                    className="object-cover object-[center_30%]"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/60 to-black/30" />
            </div>
            <div className="relative px-5 py-5">
                <PageHeader
                    className="mb-0"
                    label={<PGCRDate />}
                    title={
                        <span className="inline-flex flex-wrap items-center gap-x-3 gap-y-1">
                            {getPgcrDisplayTitle(data.metadata)}
                            <span
                                title={data.completed ? "Activity Cleared" : "Activity Not Cleared"}
                                className="inline-flex">
                                {data.completed ? (
                                    <CheckCircle className="text-status-success size-5" />
                                ) : (
                                    <XCircle className="text-status-error size-5" />
                                )}
                            </span>
                            {!data.fresh && (
                                <span
                                    title={
                                        data.fresh === null
                                            ? "This activity may or may not be a checkpoint"
                                            : "This activity was started from a checkpoint"
                                    }
                                    className="inline-flex">
                                    <MapPin
                                        className={
                                            data.fresh === null
                                                ? "text-subtle size-5"
                                                : "text-status-warning size-5"
                                        }
                                    />
                                </span>
                            )}
                            {data.isBlacklisted && (
                                <span
                                    title="This instance is blacklisted from appearing in leaderboards or tags on the participant's profiles"
                                    className="inline-flex">
                                    <TriangleAlert className="text-status-warning size-5" />
                                </span>
                            )}
                        </span>
                    }
                    description={
                        <span className="flex flex-wrap items-center gap-x-4 gap-y-1">
                            {data.metadata.isRaid && (
                                <span className="text-foreground font-semibold">
                                    {data.isContest ? "Contest" : data.metadata.versionName}
                                </span>
                            )}
                            {data.difficultyTier === "adventure" && (
                                <span className="text-status-warning font-semibold">Adventure</span>
                            )}
                            <PGCRTags />
                            <PGCRFeats />
                            <span
                                title={formatTimeRangeTitle(startDate, endDate)}
                                className="inline-flex items-center gap-1.5 tabular-nums">
                                <Clock className="size-4" />
                                {secondsToHMS(data.duration, false)}
                            </span>
                            {(data.playerCount > 3 || !data.completed) && (
                                <span
                                    title={`${completedCount} of ${data.playerCount} players completed the activity`}
                                    className="inline-flex items-center gap-1.5 whitespace-nowrap tabular-nums">
                                    <Users className="size-4" />
                                    {data.playerCount} Players
                                </span>
                            )}
                        </span>
                    }
                    actions={<PGCRMenu />}
                />
            </div>
        </div>
    )
}
