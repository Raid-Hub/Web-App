"use client"

import Link from "next/link"
import { useCallback, useMemo } from "react"
import { type MultiInstanceTimelineSegment } from "~/lib/multi/multi-types"
import { secondsToHMS } from "~/lib/presentation/formatting"
import { cn } from "~/lib/tw"

export const PGCRMultiTimeline = ({ segments }: { segments: MultiInstanceTimelineSegment[] }) => {
    const { overallStart, overallEnd } = useMemo(() => {
        if (!segments.length) {
            return { overallStart: new Date(0), overallEnd: new Date(0) }
        }
        return {
            overallStart: segments.reduce(
                (min, d) => (d.start < min ? d.start : min),
                segments[0].start
            ),
            overallEnd: segments.reduce((max, d) => (d.end > max ? d.end : max), segments[0].end)
        }
    }, [segments])

    const getRatio = useCallback(
        (date: Date) => {
            const total = overallEnd.getTime() - overallStart.getTime()
            if (total <= 0) return 0
            return (date.getTime() - overallStart.getTime()) / total
        },
        [overallEnd, overallStart]
    )

    const totalDurationSeconds = useMemo(
        () => segments.reduce((s, d) => s + d.duration, 0),
        [segments]
    )
    const totalElapsedSeconds = (overallEnd.getTime() - overallStart.getTime()) / 1000

    if (!segments.length) {
        return null
    }

    return (
        <div className="space-y-3 p-4">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <span className="text-subtle text-xs font-semibold tracking-wider uppercase">
                    Session timeline
                </span>
                <span className="text-muted-foreground text-sm tabular-nums">
                    {secondsToHMS(totalDurationSeconds, false)} in activity,{" "}
                    {secondsToHMS(totalElapsedSeconds, false)} elapsed
                </span>
            </div>
            <div>
                <div className="bg-muted relative h-4 overflow-hidden">
                    {segments.map((d, i) => {
                        if (!d.start) return null
                        const startPct = getRatio(d.start) * 100
                        const endPct = getRatio(d.end) * 100

                        return (
                            <Link
                                key={d.instanceId}
                                title={[
                                    `Instance #${i + 1}: ${d.instanceId}`,
                                    `${d.activityName}: ${d.versionName}`,
                                    `Started: ${d.start.toLocaleString()}`,
                                    `Ended: ${d.end.toLocaleString()}`,
                                    `Duration: ${secondsToHMS(d.duration, false)}`
                                ].join("\n")}
                                className={cn(
                                    "bg-foreground/60 border-background absolute top-0 h-full border-x",
                                    d.completed && "bg-status-success"
                                )}
                                style={{
                                    left: `${startPct}%`,
                                    width: `${endPct - startPct}%`
                                }}
                                href={`/pgcr/${d.instanceId}`}
                                target="_blank"
                            />
                        )
                    })}
                </div>
                <div className="text-muted-foreground mt-2 flex justify-between text-xs">
                    <span>{overallStart.toLocaleString()}</span>
                    <span>{overallEnd.toLocaleString()}</span>
                </div>
            </div>
        </div>
    )
}
