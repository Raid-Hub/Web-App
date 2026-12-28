import Image from "next/image"
import Link from "next/link"
import { useCallback } from "react"
import { useActivityTagLabels } from "~/hooks/profile/useActivityTagLabels"
import { useDebouncedHover } from "~/hooks/util/useDebouncedHover"
import { bungieIconUrl } from "~/lib/destiny"
import { cn } from "~/lib/tw"
import { Tag } from "~/models/tag"
import { Badge } from "~/shad/badge"

type RaceAchievement = {
    isGauntletRace?: boolean
    versionLabel?: string | null
    isChallenge: boolean
    isDayOne: boolean
    isContest: boolean
    isWeekOne: boolean
}

type Medal = { label: string; iconPath: string; color: string }

const RAID_EMBLEM = "/common/destiny2_content/icons/bd7a1fc995f87be96698263bc16698e7.png"
const CONTEST_MODE = "/common/destiny2_content/icons/10eb0f19b91d49c7b3e983cf8e32094f.png"
const RAID_CHALLENGE = "/common/destiny2_content/icons/86291d01b1b39aa815adbeff3295aa43.png"
const CROWNED_SKULL = "/common/destiny2_content/icons/df6e511a8b2ff51c8befdf38ac73e7fd.png"
const GUARDIAN_MEDAL =
    "/common/destiny2_content/icons/DestinyPresentationNodeDefinition_dc104657e08a78f3f46fa9833c23d720.png"

const RaceTagLabel = ({
    rank,
    instanceId,
    setActiveId,
    ...achievement
}: RaceAchievement & {
    rank: number | null
    instanceId: string
    setActiveId: (instanceId: string) => void
}) => {
    const medal = useRaceMedal(achievement)

    const hoverAction = useCallback(() => {
        if (instanceId) setActiveId(instanceId)
    }, [instanceId, setActiveId])

    const { handleHover, handleLeave } = useDebouncedHover({ action: hoverAction, debounce: 750 })

    if (!medal) return null

    return (
        <Badge variant="splash" className="gap-2 py-0 pl-0" asChild>
            <Link
                href={`/pgcr/${instanceId}`}
                onMouseEnter={handleHover}
                onMouseLeave={handleLeave}>
                <span className={cn("flex size-7 items-center justify-center", medal.color)}>
                    <Image
                        src={bungieIconUrl(medal.iconPath)}
                        alt=""
                        width={22}
                        height={22}
                        unoptimized
                        className="size-5.5 object-contain brightness-0"
                    />
                </span>
                <span>
                    {medal.label}
                    {!!rank && <b className="tabular-nums"> #{rank}</b>}
                </span>
            </Link>
        </Badge>
    )
}

const useRaceMedal = (achievement: RaceAchievement): Medal | null => {
    const tagLabels = useActivityTagLabels()

    if (achievement.isGauntletRace) {
        return {
            label: tagLabels.label(Tag.GAUNTLET_RACE),
            iconPath: CROWNED_SKULL,
            color: "bg-(--rarity-exotic)"
        }
    }
    if (achievement.isChallenge) {
        return {
            label: tagLabels.label(Tag.CHALLENGE),
            iconPath: RAID_CHALLENGE,
            color: "bg-(--medal-challenge)"
        }
    }
    if (achievement.isDayOne) {
        return {
            label: tagLabels.label(Tag.DAY_ONE),
            iconPath: RAID_EMBLEM,
            color: "bg-(--rarity-exotic)"
        }
    }
    if (achievement.isContest) {
        return {
            label: tagLabels.label(Tag.CONTEST),
            iconPath: CONTEST_MODE,
            color: "bg-(--rarity-legendary)"
        }
    }
    if (achievement.isWeekOne) {
        return {
            label: tagLabels.label(Tag.WEEK_ONE),
            iconPath: GUARDIAN_MEDAL,
            color: "bg-(--medal-week-one)"
        }
    }
    if (achievement.versionLabel) {
        return {
            label: achievement.versionLabel,
            iconPath: RAID_EMBLEM,
            color: "bg-(--rarity-uncommon)"
        }
    }

    return null
}

export default RaceTagLabel
