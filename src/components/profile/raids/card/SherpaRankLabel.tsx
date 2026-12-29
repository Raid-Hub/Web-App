import Link from "~/components/Link"
import { useRaidCardContext } from "~/components/profile/raids/RaidCardContext"
import { useRaidHubManifest } from "~/components/providers/RaidHubManifestManager"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import profileRaids from "~/messages/en/profile-raids.json"

const ENTRIES_PER_PAGE = 50

/** Mirrors the race tag on the opposite corner of the raid card. */
export const SherpaRankLabel = ({ rank }: { rank: number }) => {
    const { raidId } = useRaidCardContext()
    const { getUrlPathForActivity } = useRaidHubManifest()
    const { t } = useTranslations("profile-raids", profileRaids)
    const path = getUrlPathForActivity(raidId)

    return path ? (
        <Link
            className="absolute top-0 right-0 h-min cursor-pointer bg-purple-700 px-2.5 py-1.5 text-sm font-bold tracking-wider whitespace-nowrap text-white uppercase"
            href={`/leaderboards/individual/${path}/sherpas?page=${Math.ceil(rank / ENTRIES_PER_PAGE)}`}>
            {t("card.sherpaRank", { rank })}
        </Link>
    ) : null
}
