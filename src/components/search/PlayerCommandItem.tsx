"use client"

import { ChevronRight } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { useLocale } from "~/components/providers/LocaleManager"
import { bungieProfileIconUrl, getBungieDisplayName } from "~/lib/destiny"
import { formattedTimeSince } from "~/lib/presentation/dates"
import { cn } from "~/lib/tw"
import { type RaidHubPlayerInfo } from "~/services/raidhub/types"
import { CommandItem } from "~/shad/command"
import { PlayerSearchFullClears } from "./PlayerSearchFullClears"

export const PlayerCommandItem = ({
    player,
    date,
    handleSelect,
    size = "compact",
    showFullClears = false
}: {
    player: Omit<RaidHubPlayerInfo, "lastSeen">
    date: Date | null
    handleSelect: () => void
    size?: "compact" | "large"
    showFullClears?: boolean
}) => {
    const { locale } = useLocale()
    const large = size === "large"

    return (
        <CommandItem
            className={cn("group gap-3", large && "gap-4 px-4 py-3")}
            key={player.membershipId}
            value={`${player.bungieGlobalDisplayName}#${player.bungieGlobalDisplayNameCode}:${player.membershipId}`}
            onSelect={() => {
                handleSelect()
            }}
            asChild>
            <Link href={`/profile/${player.membershipId}`}>
                <Image
                    src={bungieProfileIconUrl(player.iconPath)}
                    alt={getBungieDisplayName(player)}
                    className={large ? "size-11" : "size-8"}
                    unoptimized
                    width={96}
                    height={96}
                />
                <div className="min-w-0">
                    <div className={cn("truncate", large && "text-base font-semibold")}>
                        {player.bungieGlobalDisplayName ?? player.displayName}
                        {player.bungieGlobalDisplayNameCode && (
                            <span className="text-muted-foreground font-normal">
                                #{player.bungieGlobalDisplayNameCode}
                            </span>
                        )}
                    </div>
                    {date && (
                        <div className="text-muted-foreground text-xs">
                            {formattedTimeSince(date, locale)}
                        </div>
                    )}
                    {showFullClears && (
                        <PlayerSearchFullClears membershipId={player.membershipId} />
                    )}
                </div>
                {large && (
                    <ChevronRight className="ml-auto size-5 opacity-0 transition-opacity group-data-[selected=true]:opacity-100" />
                )}
            </Link>
        </CommandItem>
    )
}
