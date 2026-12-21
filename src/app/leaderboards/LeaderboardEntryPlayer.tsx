"use client"

import Image from "next/image"
import Link from "next/link"
import { useState } from "react"
import { type LeaderboardEntryPlayer } from "~/app/leaderboards/LeaderboardEntries"
import { OptionalWrapper } from "~/components/OptionalWrapper"
import { bungieProfileIconUrl } from "~/util/destiny"

export const LeaderboardEntryPlayerComponent = (player: LeaderboardEntryPlayer) => {
    const [icon, setIcon] = useState<string>(player.iconUrl ?? bungieProfileIconUrl(null))
    return (
        <OptionalWrapper
            condition={player.url}
            wrapper={({ children, value }) => (
                <Link
                    className="pointer-events-auto [color:unset]"
                    href={value}
                    target={value.startsWith("/") ? "" : "_blank"}>
                    {children}
                </Link>
            )}>
            <div className="flex flex-1 items-center justify-start gap-4 p-1">
                <div className="relative aspect-square min-h-[25px]">
                    <Image
                        unoptimized
                        onError={() => setIcon(bungieProfileIconUrl(null))}
                        src={icon}
                        alt={`icon for ${player.displayName}`}
                        fill
                    />
                </div>
                <span>{player.displayName}</span>
            </div>
        </OptionalWrapper>
    )
}
