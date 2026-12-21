"use client"

import { LinkIcon } from "lucide-react"
import Link from "next/link"
import { useMemo } from "react"
import { useItemDefinition } from "~/hooks/dexie"
import { usePGCRContext } from "~/hooks/pgcr/ClientStateManager"
import { useGetCharacterClass } from "~/hooks/pgcr/useCharacterClass"
import { getActivityParticipationPercentage } from "~/lib/pgcr/formatting"
import { cn } from "~/lib/tw"
import { type RaidHubInstancePlayerExtended } from "~/services/raidhub/types"
import { Avatar, AvatarFallback, AvatarImage } from "~/shad/avatar"
import { TableCell, TableRow } from "~/shad/table"
import { bungieProfileIconUrl, getBungieDisplayName } from "~/util/destiny"
import { secondsToHMS } from "~/util/presentation/formatting"
import { PlayerBadge } from "./player-badge"

interface PlayerRowProps {
    player: RaidHubInstancePlayerExtended
}

export default function PlayerRow({ player }: PlayerRowProps) {
    const { data, playerStatsMerged, mvp, query } = usePGCRContext()

    const stats = playerStatsMerged.get(player.playerInfo.membershipId)!
    const teamKills = useMemo(
        () => playerStatsMerged.reduce((total, playerStats) => total + playerStats.kills, 0),
        [playerStatsMerged]
    )
    const killSharePct = teamKills > 0 ? ((stats.kills + stats.assists) / teamKills) * 100 : 0
    const timePlayed = Math.min(stats.timePlayedSeconds, data.duration)
    const activityPercentage = getActivityParticipationPercentage(
        stats.timePlayedSeconds,
        data.duration
    )

    const displayName = getBungieDisplayName(player.playerInfo, { excludeCode: true })

    const emblemDefinition = useItemDefinition(player.characters[0].emblemHash ?? 0)

    const getCharacterIcon = useGetCharacterClass()

    return (
        <TableRow
            className={cn("cursor-pointer", !player.completed && "text-subtle")}
            onClick={() => query.set("player", player.playerInfo.membershipId)}>
            <TableCell className="py-2">
                <div className="flex min-w-[12rem] items-center gap-3">
                    <Avatar
                        className={cn("hidden size-6 md:flex", {
                            "opacity-40 grayscale": !player.completed
                        })}>
                        <AvatarImage
                            src={bungieProfileIconUrl(emblemDefinition?.secondaryOverlay)}
                            alt={displayName}
                        />
                        <AvatarFallback className="bg-raise text-xs">
                            {displayName.charAt(0).toLocaleUpperCase()}
                        </AvatarFallback>
                    </Avatar>

                    <span className="flex items-center gap-1">
                        {player.characters
                            .toSorted((c1, c2) => {
                                if (!c1.completed !== c2.completed) {
                                    return c1.completed ? -1 : 1
                                }
                                if (c1.timePlayedSeconds !== c2.timePlayedSeconds) {
                                    return c2.timePlayedSeconds - c1.timePlayedSeconds
                                }
                                return c2.kills - c1.kills
                            })
                            .map(character => {
                                const [CharacterIcon, characterName] = getCharacterIcon(
                                    character.classHash
                                )
                                return (
                                    <span
                                        key={character.characterId}
                                        title={characterName}
                                        aria-label={characterName}
                                        className="inline-flex">
                                        <CharacterIcon
                                            className={cn(
                                                "size-5",
                                                player.completed
                                                    ? "text-muted-foreground"
                                                    : "text-subtle"
                                            )}
                                        />
                                    </span>
                                )
                            })}
                    </span>

                    <button
                        type="button"
                        className={cn(
                            "max-w-[10rem] cursor-pointer truncate text-left font-medium outline-none",
                            player.completed && "text-foreground"
                        )}>
                        {displayName}
                    </button>

                    <span className="hidden items-center gap-2 md:flex">
                        {mvp === player.playerInfo.membershipId && <PlayerBadge variant="mvp" />}
                        {player.isFirstClear && <PlayerBadge variant="firstClear" />}
                        {!player.completed && <PlayerBadge variant="dnf" />}
                    </span>

                    <Link
                        href={`/profile/${player.playerInfo.membershipId}`}
                        title="View profile"
                        aria-label={`View ${displayName}'s profile`}
                        className="text-subtle hover:text-foreground ml-auto"
                        onClick={e => e.stopPropagation()}>
                        <LinkIcon className="size-4" />
                    </Link>
                </div>
            </TableCell>
            <TableCell numeric className="py-2">
                {stats.kills.toLocaleString()}
            </TableCell>
            <TableCell numeric className="py-2">
                {stats.deaths.toLocaleString()}
            </TableCell>
            <TableCell numeric className="hidden py-2 md:table-cell">
                {stats.assists.toLocaleString()}
            </TableCell>
            <TableCell
                numeric
                className="hidden py-2 md:table-cell"
                title="(Kills + assists) / team kills. Participation rate, not a share that sums to 100%.">
                {killSharePct.toFixed(1)}%
            </TableCell>
            <TableCell
                numeric
                className="py-2"
                title={
                    activityPercentage != null
                        ? `Present for ${activityPercentage}% of the activity`
                        : "Time played may be capped; participation percentage unavailable"
                }>
                {secondsToHMS(timePlayed, false)}
                {activityPercentage != null && (
                    <span className="text-subtle ml-2 text-xs">{activityPercentage}%</span>
                )}
            </TableCell>
        </TableRow>
    )
}
