"use client"

import {
    getPlaySessionEndAt,
    getPlaySessionSpanSeconds,
    getPlaySessionStartAt,
    type PlaySession
} from "~/lib/activity/sessions"

import { Card } from "~/shad/card"
import { Separator } from "~/shad/separator"

import { secondsToHMS } from "~/util/presentation/formatting"

import { ActivityClusterBlock } from "./ActivityClusterBlock"

export const PlaySessionBlock = ({
    session,

    profileMembershipIds
}: {
    session: PlaySession

    profileMembershipIds: readonly string[]
}) => {
    const spanSeconds = getPlaySessionSpanSeconds(session)

    const timeFormatter = new Intl.DateTimeFormat(undefined, {
        hour: "numeric",

        minute: "2-digit"
    })

    return (
        <Card className="gap-0 overflow-hidden">
            <header className="border-line border-b px-4 py-2">
                <div className="text-muted-foreground flex flex-wrap items-center gap-x-2 text-sm tabular-nums">
                    <span>
                        {timeFormatter.format(getPlaySessionStartAt(session))} –{" "}
                        {timeFormatter.format(getPlaySessionEndAt(session))}
                    </span>

                    {spanSeconds > 0 && (
                        <>
                            <Separator orientation="vertical" className="bg-line-strong h-3" />

                            <span className="text-foreground">
                                {secondsToHMS(spanSeconds, false)}
                            </span>
                        </>
                    )}
                </div>
            </header>

            <div className="divide-line flex flex-col divide-y">
                {session.clusters.map(cluster => (
                    <ActivityClusterBlock
                        key={cluster.id}
                        cluster={cluster}
                        profileMembershipIds={profileMembershipIds}
                    />
                ))}
            </div>
        </Card>
    )
}
