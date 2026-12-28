"use client"

import Image from "next/image"
import Link from "next/link"
import { useLocale } from "~/components/providers/LocaleManager"
import { bungieProfileIconUrl } from "~/lib/destiny"
import { formattedTimeSince } from "~/lib/presentation/dates"
import { cn } from "~/lib/tw"
import { type RaidHubPlayerInfo } from "~/services/raidhub/types"
import { CommandItem } from "~/shad/command"

export const PlayerCommandItem = ({
    player,
    date,
    handleSelect,
    size = "compact"
}: {
    player: Omit<RaidHubPlayerInfo, "lastSeen">
    date: Date | null
    handleSelect: () => void
    size?: "compact" | "large"
}) => {
    const { locale } = useLocale()
    const large = size === "large"

    return (
        <CommandItem
            className={cn("gap-3", large && "gap-4 px-4 py-3")}
            key={player.membershipId}
            value={`${player.bungieGlobalDisplayName}#${player.bungieGlobalDisplayNameCode}:${player.membershipId}`}
            onSelect={() => {
                handleSelect()
            }}
            asChild>
            <Link href={`/profile/${player.membershipId}`}>
                <Image
                    src={bungieProfileIconUrl(player.iconPath)}
                    alt=""
                    className={large ? "size-11" : "size-8"}
                    unoptimized
                    width={96}
                    height={96}
                />
                <div className={cn("min-w-0 truncate font-medium", large && "text-base")}>
                    {player.bungieGlobalDisplayName ?? player.displayName}
                    {player.bungieGlobalDisplayNameCode && (
                        <span className="text-muted-foreground font-normal">
                            #{player.bungieGlobalDisplayNameCode}
                        </span>
                    )}
                </div>
                {date && (
                    <span className="text-muted-foreground ml-auto shrink-0 text-xs tabular-nums">
                        {formattedTimeSince(date, locale)}
                    </span>
                )}
            </Link>
        </CommandItem>
    )
}
