import Link from "next/link"
import Checkmark from "~/components/icons/Checkmark"
import Xmark from "~/components/icons/Xmark"
import { useActivityDisplayParts } from "~/hooks/useActivityDisplayParts"
import { cn } from "~/lib/tw"
import { Tag } from "~/models/tag"
import { type RaidHubInstanceForPlayer } from "~/services/raidhub/types"
import { secondsToHMS } from "~/util/presentation/formatting"

export const ActivityAttemptRow = ({ activity }: { activity: RaidHubInstanceForPlayer }) => {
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
            className="hover:bg-raidhub/5 grid grid-cols-[4.25rem_minmax(0,1fr)_auto_auto] items-center gap-x-2 px-4 py-2 transition-colors sm:grid-cols-[5rem_minmax(0,1fr)_auto_auto]">
            <time className="text-muted-foreground shrink-0 text-xs tabular-nums">
                {date.toLocaleTimeString(undefined, {
                    hour: "numeric",
                    minute: "2-digit"
                })}
            </time>

            <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1">
                {display?.tags.length ? (
                    display.tags.map(tag => (
                        <span
                            key={tag}
                            className={cn(
                                "text-muted-foreground text-xs",
                                tag === Tag.CHECKPOINT && "text-foreground"
                            )}>
                            {tag}
                        </span>
                    ))
                ) : (
                    <span className="text-muted-foreground text-xs">Standard</span>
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

            <span className="text-muted-foreground w-14 shrink-0 text-right text-xs tabular-nums">
                {secondsToHMS(activity.duration, false)}
            </span>
        </Link>
    )
}
