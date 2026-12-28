import Link from "next/link"
import { useRaidCardContext } from "~/components/profile/raids/RaidCardContext"
import { useRaidHubManifest } from "~/components/providers/RaidHubManifestManager"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import profileRaids from "~/messages/en/profile-raids.json"
import { Badge } from "~/shad/badge"

const ENTRIES_PER_PAGE = 50

/** Mirrors the race tag on the opposite corner of the raid card. */
export const SherpaRankLabel = ({ rank }: { rank: number }) => {
    const { raidId } = useRaidCardContext()
    const { getUrlPathForActivity } = useRaidHubManifest()
    const { t } = useTranslations("profile-raids", profileRaids)
    const path = getUrlPathForActivity(raidId)

    return path ? (
        <Badge variant="splash" className="absolute top-4 right-4 text-purple-200" asChild>
            <Link
                href={`/leaderboards/individual/${path}/sherpas?page=${Math.ceil(rank / ENTRIES_PER_PAGE)}`}>
                {t("card.sherpaRank", { rank })}
            </Link>
        </Badge>
    ) : null
}
