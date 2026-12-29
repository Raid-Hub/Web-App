"use client"

import { useLocale } from "~/components/providers/LocaleManager"
import { useFormatLocale } from "~/components/providers/SiteLanguageProvider"
import {
    getPlaySessionEndAt,
    getPlaySessionSpanSeconds,
    getPlaySessionStartAt,
    type PlaySession
} from "~/lib/activity/sessions"

import { Card } from "~/shad/card"
import { Separator } from "~/shad/separator"

import { secondsToHMS } from "~/lib/presentation/formatting"

import { ActivityClusterBlock } from "./ActivityClusterBlock"

export const PlaySessionBlock = ({
    session,

    profileMembershipIds
}: {
    session: PlaySession

    profileMembershipIds: readonly string[]
}) => {
    const formatLocale = useFormatLocale()
    const { locale } = useLocale()
    const spanSeconds = getPlaySessionSpanSeconds(session)

    const timeFormatter = new Intl.DateTimeFormat(locale, {
        hour: "numeric",

        minute: "2-digit"
    })

    return (
        <Card className="bg-card/65 gap-0 overflow-hidden">
            <header className="border-line bg-muted/20 border-b px-4 py-2.5">
                <div className="text-muted-foreground flex flex-wrap items-center gap-x-2 text-xs tabular-nums sm:text-sm">
                    <span>
                        {timeFormatter.format(getPlaySessionStartAt(session))} –{" "}
                        {timeFormatter.format(getPlaySessionEndAt(session))}
                    </span>

                    {spanSeconds > 0 && (
                        <>
                            <Separator orientation="vertical" className="bg-line-strong h-3" />

                            <span className="text-foreground/80">
                                {secondsToHMS(spanSeconds, false, formatLocale)}
                            </span>
                        </>
                    )}
                </div>
            </header>

            <div className="flex flex-col gap-2.5 p-2.5">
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
