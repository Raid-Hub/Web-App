"use client"

import { useLocale } from "~/components/providers/LocaleManager"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import profileHeader from "~/messages/en/profile-header.json"
import { useRaidHubPlayer } from "~/services/raidhub/useRaidHubPlayers"

// Each count is a full profile request, which also queues a crawl of that player in the API
export const FULL_CLEARS_RESULT_LIMIT = 3

export const PlayerSearchFullClears = ({ membershipId }: { membershipId: string }) => {
    const { locale } = useLocale()
    const { data: player } = useRaidHubPlayer(membershipId)
    const { t } = useTranslations("profile-header", profileHeader)

    return player ? (
        <span className="text-muted-foreground text-xs">
            {t("ranks.fullClears")}: {player.stats.global.freshClears.value.toLocaleString(locale)}
        </span>
    ) : null
}
