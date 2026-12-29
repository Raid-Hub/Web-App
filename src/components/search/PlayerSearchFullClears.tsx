"use client"

import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import profileHeader from "~/messages/en/profile-header.json"
import { useRaidHubPlayer } from "~/services/raidhub/useRaidHubPlayers"

export const PlayerSearchFullClears = ({ membershipId }: { membershipId: string }) => {
    const { data: player } = useRaidHubPlayer(membershipId)
    const { t } = useTranslations("profile-header", profileHeader)

    return player ? (
        <span className="text-muted-foreground text-xs">
            {t("ranks.fullClears")}: {player.stats.global.freshClears.value.toLocaleString()}
        </span>
    ) : null
}
