"use client"

import Link from "~/components/Link"
import Checkmark from "~/components/icons/Checkmark"
import Xmark from "~/components/icons/Xmark"
import { useFormatLocale, useTranslations } from "~/components/providers/SiteLanguageProvider"
import { useActivityTagLabels } from "~/hooks/profile/useActivityTagLabels"
import { useActivityDisplayParts } from "~/hooks/useActivityDisplayParts"
import { secondsToHMS } from "~/lib/presentation/formatting"
import { cn } from "~/lib/tw"
import profileHistory from "~/messages/en/profile-history.json"
import { Tag } from "~/models/tag"
import { type RaidHubInstanceForPlayer } from "~/services/raidhub/types"
import { Badge } from "~/shad/badge"

export const ActivityAttemptRow = ({
    activity,
    compact = false
}: {
    activity: RaidHubInstanceForPlayer
    compact?: boolean
}) => {
    const formatLocale = useFormatLocale()
    const { t } = useTranslations("profile-history", profileHistory)
    const tagLabels = useActivityTagLabels()
    const display = useActivityDisplayParts(activity, {
        includeFresh: false,
        excludeTitle: true
    })
    const completed = activity.player.completed
    const date = new Date(activity.dateCompleted)

    return (
        <Link
            href={`/pgcr/${activity.instanceId}`}
            rel="nofollow"
            className={cn(
                "hover:bg-raise grid grid-cols-[4.25rem_minmax(0,1fr)_auto_auto] items-center gap-x-2 px-3 transition-colors sm:grid-cols-[5rem_minmax(0,1fr)_auto_auto]",
                compact ? "py-2" : "py-2.5"
            )}>
            <time className="text-muted-foreground shrink-0 text-[11px] tabular-nums sm:text-xs">
                {date.toLocaleTimeString(undefined, {
                    hour: "numeric",
                    minute: "2-digit"
                })}
            </time>

            <div className="flex min-w-0 flex-wrap items-center gap-1">
                {display?.tags.length ? (
                    display.tags.map(tag => (
                        <Badge
                            key={tag}
                            variant="outline"
                            className={cn(
                                "border-line bg-muted/20 h-5 px-1.5 py-0 text-[10px] font-medium",
                                tag === Tag.CHECKPOINT && "border-line-strong text-foreground"
                            )}>
                            {tagLabels.label(tag)}
                        </Badge>
                    ))
                ) : (
                    <span className="text-muted-foreground text-xs">{t("standard")}</span>
                )}
            </div>

            <div
                className={cn(
                    "flex size-5 shrink-0 items-center justify-center",
                    completed ? "text-status-success" : "text-status-error"
                )}
                aria-hidden>
                {completed ? <Checkmark sx={16} /> : <Xmark sx={16} />}
            </div>

            <span className="text-muted-foreground w-14 shrink-0 text-right text-[11px] tabular-nums sm:text-xs">
                {secondsToHMS(activity.duration, false, formatLocale)}
            </span>
        </Link>
    )
}
