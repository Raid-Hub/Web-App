import { useMemo } from "react"
import { useRaidHubManifest } from "~/components/providers/RaidHubManifestManager"
import { DotBlacklisted, DotFail, DotFlawless, DotSuccess, DotTaxi } from "~/lib/profile/constants"
import { Tag } from "~/models/tag"
import type { RaidHubInstanceForPlayer } from "~/services/raidhub/types"
import { secondsToHMS, wrapText } from "~/util/presentation/formatting"
import { getRelativeTime } from "~/util/presentation/pastDates"
import { FULL_HEIGHT } from "./DotGraph"

export type DotTooltipProps = {
    offset: {
        x: number
        y: number
    }
    isShowing: boolean
    activity: RaidHubInstanceForPlayer
}

const DotTooltip = ({ offset, isShowing, activity }: DotTooltipProps) => {
    const { getVersionString } = useRaidHubManifest()
    const dateString = useMemo(
        () => getRelativeTime(new Date(activity.dateCompleted)),
        [activity.dateCompleted]
    )

    const versionString = useMemo(
        () => wrapText(getVersionString(activity.versionId), 18),
        [activity.versionId, getVersionString]
    )

    const lowman = activity.completed
        ? activity.playerCount === 1
            ? Tag.SOLO
            : activity.playerCount === 2
              ? Tag.DUO
              : activity.playerCount === 3
                ? Tag.TRIO
                : null
        : null

    return (
        <div
            role="tooltip"
            className="bg-background/90 pointer-events-none absolute flex -translate-y-1/2 flex-col flex-nowrap justify-center border p-2 text-center text-xs text-white tabular-nums transition-opacity duration-200 ease-in-out select-none hover:hidden"
            style={{
                top: `${(offset.y / FULL_HEIGHT) * 100}%`,
                left: `${offset.x}px`,
                opacity: isShowing ? 1 : 0,
                borderColor: activity.isBlacklisted
                    ? DotBlacklisted
                    : activity.player.completed
                      ? activity.flawless
                          ? DotFlawless
                          : DotSuccess
                      : activity.completed
                        ? DotTaxi
                        : DotFail
            }}>
            <div>{secondsToHMS(activity.duration, false)}</div>
            <div className="text-muted-foreground">{dateString}</div>
            <hr className="border-line my-1" />
            <div className="flex flex-col">
                <span>{lowman}</span>
                <span>{activity.flawless && Tag.FLAWLESS}</span>
                <span className="whitespace-pre-line">{versionString}</span>
            </div>
        </div>
    )
}

export default DotTooltip
