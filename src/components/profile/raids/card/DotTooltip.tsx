import { useMemo } from "react"
import { useRaidHubManifest } from "~/components/providers/RaidHubManifestManager"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { useActivityTagLabels } from "~/hooks/profile/useActivityTagLabels"
import { CompactAge } from "~/lib/presentation/CompactAge"
import { secondsToHMS, wrapText } from "~/lib/presentation/formatting"
import { AppearanceSettings } from "~/lib/storage/appearanceSettings"
import profileRaids from "~/messages/en/profile-raids.json"
import { Tag } from "~/models/tag"
import type { RaidHubInstanceForPlayer } from "~/services/raidhub/types"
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
    const { t } = useTranslations("profile-raids", profileRaids)
    const tagLabels = useActivityTagLabels()
    const dateString = useMemo(() => {
        const age = CompactAge.measure(Date.now() - new Date(activity.dateCompleted).getTime())
        return age.unit === "yearsWeeks"
            ? t("dot.ago.yearsWeeks", { years: age.years, weeks: age.weeks })
            : t(`dot.ago.${age.unit}`, { count: age.count })
    }, [activity.dateCompleted, t])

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
            className="bg-background/90 pointer-events-none absolute flex -translate-y-1/2 flex-col flex-nowrap justify-center rounded-md border p-2 text-center text-xs text-white tabular-nums transition-opacity duration-200 ease-in-out select-none hover:hidden"
            style={{
                top: `${(offset.y / FULL_HEIGHT) * 100}%`,
                left: `${offset.x}px`,
                opacity: isShowing ? 1 : 0,
                borderColor: AppearanceSettings.dotPaint(
                    activity.isBlacklisted
                        ? "blacklisted"
                        : activity.player.completed
                          ? activity.flawless
                              ? "flawless"
                              : "success"
                          : activity.completed
                            ? "taxi"
                            : "fail"
                )
            }}>
            <div>{secondsToHMS(activity.duration, false)}</div>
            <div className="text-muted-foreground">{dateString}</div>
            <hr className="border-line my-1" />
            <div className="flex flex-col">
                <span>{lowman && tagLabels.label(lowman)}</span>
                <span>{activity.flawless && tagLabels.label(Tag.FLAWLESS)}</span>
                <span className="whitespace-pre-line">{versionString}</span>
            </div>
        </div>
    )
}

export default DotTooltip
