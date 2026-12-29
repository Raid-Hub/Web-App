"use client"

import Image from "next/image"
import Link from "next/link"
import { useState } from "react"
import { type LeaderboardEntryPlayer } from "~/app/leaderboards/LeaderboardEntries"
import { OptionalWrapper } from "~/components/OptionalWrapper"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { bungieProfileIconUrl } from "~/lib/destiny"
import leaderboards from "~/messages/en/leaderboards.json"

export const LeaderboardEntryPlayerComponent = (player: LeaderboardEntryPlayer) => {
    const { t } = useTranslations("leaderboards", leaderboards)
    const [brokenIcon, setBrokenIcon] = useState<string>()
    const icon =
        player.iconUrl && player.iconUrl !== brokenIcon
            ? player.iconUrl
            : bungieProfileIconUrl(null)
    return (
        <OptionalWrapper
            condition={player.url}
            wrapper={({ children, value }) => (
                <Link
                    className="pointer-events-auto text-inherit"
                    href={value}
                    target={value.startsWith("/") ? "" : "_blank"}>
                    {children}
                </Link>
            )}>
            <div className="flex min-w-0 flex-1 items-center justify-start gap-3">
                <div className="relative size-6 shrink-0">
                    <Image
                        unoptimized
                        onError={() => setBrokenIcon(player.iconUrl)}
                        src={icon}
                        alt={t("entry.playerIcon", { name: player.displayName })}
                        fill
                    />
                </div>
                <span className="truncate">{player.displayName}</span>
            </div>
        </OptionalWrapper>
    )
}
