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
            className="pointer-events-none absolute flex -translate-y-1/2 flex-col flex-nowrap justify-center rounded-[9px] border bg-black/65 p-[5px] text-center text-[0.7rem] text-white transition-opacity duration-200 ease-in-out select-none hover:hidden"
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
            <div className="text-[rgb(170,170,170)]">{dateString}</div>
            <hr className="my-[0.3em] border-[0.1px] opacity-40" />
            <div className="flex flex-col">
                <span>{lowman}</span>
                <span>{activity.flawless && Tag.FLAWLESS}</span>
                <span className="whitespace-pre-line">{versionString}</span>
            </div>
        </div>
    )
}

export default DotTooltip
