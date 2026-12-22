"use client"

import { CheckCircle, Clock, MapPin, TriangleAlert, Users, XCircle } from "lucide-react"
import { usePGCRContext } from "~/hooks/pgcr/ClientStateManager"
import { getPgcrDisplayTitle } from "~/lib/pgcr/formatting"
import { formatTimeRangeTitle } from "~/lib/pgcr/time-range-title"
import { secondsToHMS } from "~/lib/presentation/formatting"
import { PageHeader } from "~/shad/page-header"
import { CloudflareActivitySplash } from "../CloudflareImage"
import { HoverNote } from "./hover-note"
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
            <div className="absolute inset-y-0 right-0 w-full max-w-[960px] [mask-image:linear-gradient(to_right,transparent,black_40%)]">
                <CloudflareActivitySplash
                    activityId={data.activityId}
                    versionId={data.versionId}
                    alt=""
                    fill
                    sizes="960px"
                    className="object-cover object-[center_30%]"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-black/70 to-black/20" />
            </div>
            <div className="absolute top-3 right-3 z-10">
                <PGCRMenu />
            </div>
            <div className="relative py-5 pr-24 pl-5">
                <PageHeader
                    className="mb-0"
                    label={<PGCRDate />}
                    title={
                        <span className="inline-flex flex-wrap items-center gap-x-3 gap-y-1">
                            {getPgcrDisplayTitle(data.metadata)}
                            <HoverNote
                                className="inline-flex"
                                note={data.completed ? "Activity Cleared" : "Activity Not Cleared"}>
                                {data.completed ? (
                                    <CheckCircle className="text-status-success size-5" />
                                ) : (
                                    <XCircle className="text-status-error size-5" />
                                )}
                            </HoverNote>
                            {!data.fresh && (
                                <HoverNote
                                    className="inline-flex"
                                    note={
                                        data.fresh === null
                                            ? "This activity may or may not be a checkpoint"
                                            : "This activity was started from a checkpoint"
                                    }>
                                    <MapPin
                                        className={
                                            data.fresh === null
                                                ? "text-subtle size-5"
                                                : "text-status-warning size-5"
                                        }
                                    />
                                </HoverNote>
                            )}
                            {data.isBlacklisted && (
                                <HoverNote
                                    className="inline-flex"
                                    note="This instance is blacklisted from appearing in leaderboards or tags on the participant's profiles">
                                    <TriangleAlert className="text-status-warning size-5" />
                                </HoverNote>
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
                            <HoverNote
                                className="inline-flex items-center gap-1.5 tabular-nums"
                                note={formatTimeRangeTitle(startDate, endDate)}>
                                <Clock className="size-4" />
                                {secondsToHMS(data.duration, false)}
                            </HoverNote>
                            {(data.playerCount > 3 || !data.completed) && (
                                <HoverNote
                                    className="inline-flex items-center gap-1.5 whitespace-nowrap tabular-nums"
                                    note={`${completedCount} of ${data.playerCount} players completed the activity`}>
                                    <Users className="size-4" />
                                    {data.playerCount} Players
                                </HoverNote>
                            )}
                        </span>
                    }
                />
            </div>
        </div>
    )
}
