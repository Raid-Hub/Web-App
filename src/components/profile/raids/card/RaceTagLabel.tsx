import { useCallback, useMemo } from "react"
import Link from "~/components/Link"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { useActivityTagLabels } from "~/hooks/profile/useActivityTagLabels"
import { useDebouncedHover } from "~/hooks/util/useDebouncedHover"
import profileTags from "~/messages/en/profile-tags.json"
import { Tag } from "~/models/tag"

const RaceTagLabel = ({
    rank,
    isGauntletRace,
    versionLabel,
    isChallenge,
    isDayOne,
    isContest,
    isWeekOne,
    instanceId,
    setActiveId
}: {
    rank: number | null
    instanceId: string
    isGauntletRace?: boolean
    versionLabel?: string | null
    isChallenge: boolean
    isDayOne: boolean
    isContest: boolean
    isWeekOne: boolean
    setActiveId: (instanceId: string) => void
}) => {
    const label = useRaceLabel({
        rank,
        isGauntletRace,
        versionLabel,
        isChallenge,
        isDayOne,
        isContest,
        isWeekOne
    })

    const hoverAction = useCallback(() => {
        if (instanceId) setActiveId(instanceId)
    }, [instanceId, setActiveId])

    const { handleHover, handleLeave } = useDebouncedHover({ action: hoverAction, debounce: 750 })

    return label ? (
        <Link
            className="bg-logo absolute h-min cursor-pointer px-2.5 py-1.5 text-sm font-bold tracking-wider whitespace-nowrap text-white uppercase"
            href={`/pgcr/${instanceId}`}
            onMouseEnter={handleHover}
            onMouseLeave={handleLeave}>
            <span>{label}</span>
        </Link>
    ) : null
}

const useRaceLabel = (props: {
    rank: number | null
    isGauntletRace?: boolean
    versionLabel?: string | null
    isChallenge: boolean
    isDayOne: boolean
    isContest: boolean
    isWeekOne: boolean
}): string | null => {
    const tagLabels = useActivityTagLabels()
    const { t } = useTranslations("profile-tags", profileTags)

    const label = useMemo(() => {
        if (props.isGauntletRace) {
            return tagLabels.label(Tag.GAUNTLET_RACE)
        } else if (props.isChallenge) {
            return tagLabels.label(Tag.CHALLENGE)
        } else if (props.isDayOne) {
            return tagLabels.label(Tag.DAY_ONE)
        } else if (props.isContest) {
            return tagLabels.label(Tag.CONTEST)
        } else if (props.isWeekOne) {
            return tagLabels.label(Tag.WEEK_ONE)
        } else if (props.versionLabel) {
            return props.versionLabel
        } else {
            return null
        }
    }, [
        tagLabels,
        props.isGauntletRace,
        props.versionLabel,
        props.isChallenge,
        props.isDayOne,
        props.isContest,
        props.isWeekOne
    ])

    if (label) {
        return props.rank ? t("withRank", { label, rank: props.rank }) : label
    } else {
        return null
    }
}
export default RaceTagLabel
