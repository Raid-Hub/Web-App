import { animate } from "framer-motion"
import Link from "next/link"
import {
    memo,
    useCallback,
    useEffect,
    useRef,
    type Dispatch,
    type MouseEvent,
    type SetStateAction
} from "react"
import RaidSkull from "~/components/icons/RaidSkull"
import { useRaidCardContext } from "~/components/profile/raids/RaidCardContext"
import { useRaidHubManifest } from "~/components/providers/RaidHubManifestManager"
import { AppearanceSettings } from "~/lib/storage/appearanceSettings"
import { DotActivityState } from "~/lib/storage/dotActivityState"
import { type RaidHubInstanceForPlayer } from "~/services/raidhub/types"
import { RADIUS, SKULL_FACTOR, SPACING, STAR_OFFSETS } from "./DotGraph"
import { type DotTooltipProps } from "./DotTooltip"

type DotProps = {
    activity: RaidHubInstanceForPlayer
    centerX: number
    centerY: number
    isTargeted: boolean
    isViewed: boolean
    navigationIds: readonly string[]
    setTooltip: Dispatch<SetStateAction<DotTooltipProps | null>>
}

const Dot = memo(function Dot({
    centerX,
    activity,
    centerY,
    isTargeted,
    isViewed,
    navigationIds,
    setTooltip
}: DotProps) {
    const { raidId } = useRaidCardContext()
    const { getActivityDefinition } = useRaidHubManifest()
    const isRaid = !!getActivityDefinition(raidId)?.isRaid
    const ref = useRef<HTMLAnchorElement | null>(null)
    const handleHover = useCallback(
        ({ clientX, currentTarget }: MouseEvent) => {
            // if anything breaks with the tooltip, check this first
            const containerToEdge =
                currentTarget.parentElement!.parentElement!.getBoundingClientRect().left
            const xOffset = clientX - containerToEdge + SPACING

            setTooltip({
                isShowing: true,
                activity,
                offset: {
                    x: xOffset,
                    y: centerY
                }
            })
        },
        [activity, centerY, setTooltip]
    )

    const handleMouseLeave = useCallback(() => {
        setTooltip(current => current && { ...current, isShowing: false })
    }, [setTooltip])

    useEffect(() => {
        if (isTargeted && ref.current) {
            ref.current.scrollIntoView({
                block: "nearest",
                inline: "center",
                behavior: "smooth"
            })

            void animate(
                ref.current,
                { opacity: [1, 0, 1] },
                { repeat: 3, duration: 1, type: "tween" }
            )
        }
    }, [isTargeted])

    const { elevatedDifficulties } = useRaidHubManifest()
    const { feats } = useRaidHubManifest()
    const selectedFeats = activity.skullHashes.filter(hash => feats.some(f => f.skullHash === hash))
    const isChallenging =
        elevatedDifficulties.includes(activity.versionId) || selectedFeats.length >= 3
    const hitRadius = RADIUS * 1.5

    return (
        <Link
            href={`/pgcr/${activity.instanceId}`}
            rel="nofollow"
            ref={ref}
            onClick={() => DotActivityState.startNavigation(navigationIds, activity.instanceId)}
            onMouseEnter={handleHover}
            onMouseLeave={handleMouseLeave}
            className="cursor-pointer [&:hover_circle]:[r:8] [&>circle]:pointer-events-none [&>polygon]:pointer-events-none [&>svg]:pointer-events-none">
            <circle
                style={{
                    fill: AppearanceSettings.dotPaint(
                        activity.player.completed
                            ? activity.isBlacklisted
                                ? "blacklisted"
                                : activity.flawless
                                  ? "flawless"
                                  : "success"
                            : activity.completed
                              ? "taxi"
                              : "fail"
                    )
                }}
                fillOpacity={isViewed ? 0.45 : 0.978}
                r={RADIUS}
                cx={centerX}
                cy={centerY}
            />
            {isViewed && <circle fill="white" r={RADIUS * 0.3} cx={centerX + 4} cy={centerY - 4} />}

            {activity.completed && activity.playerCount <= 3 ? (
                <Star x={centerX} y={centerY} spinning={activity.playerCount === 1} />
            ) : (
                isRaid &&
                (activity.isContest || activity.isDayOne) && (
                    <RaidSkull
                        color="white"
                        width={2 * SKULL_FACTOR * RADIUS}
                        height={2 * SKULL_FACTOR * RADIUS}
                        x={centerX - SKULL_FACTOR * RADIUS}
                        y={centerY - SKULL_FACTOR * RADIUS}
                    />
                )
            )}
            {isChallenging && (
                <circle
                    fill="none"
                    stroke="white"
                    strokeWidth={RADIUS / 10}
                    r={RADIUS * 0.95}
                    cx={centerX}
                    cy={centerY}
                />
            )}
            <rect
                x={centerX - hitRadius}
                y={centerY - hitRadius}
                width={hitRadius * 2}
                height={hitRadius * 2}
                fill="transparent"
            />
        </Link>
    )
})

type StarProps = { x: number; y: number; spinning: boolean }
const Star = ({ x, y, spinning }: StarProps) => {
    const points = STAR_OFFSETS.map(([dx, dy]) => [x + dx, y + dy] as const)
    return (
        <polygon fill="white" points={points.map(coords => coords.join(",")).join(" ")}>
            {spinning && (
                <animateTransform
                    attributeName="transform"
                    attributeType="XML"
                    type="rotate"
                    from={`0 ${x} ${y}`}
                    to={`360 ${x} ${y}`}
                    dur="4s"
                    repeatCount="indefinite"
                />
            )}
        </polygon>
    )
}

export default Dot
