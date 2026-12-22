"use client"

import { LinkIcon } from "lucide-react"
import Link from "next/link"
import { useMemo } from "react"
import { useItemDefinition } from "~/hooks/dexie"
import { usePGCRContext } from "~/hooks/pgcr/ClientStateManager"
import { useGetCharacterClass } from "~/hooks/pgcr/useCharacterClass"
import { bungieBannerEmblemUrl, bungieProfileIconUrl, getBungieDisplayName } from "~/lib/destiny"
import { getActivityParticipationPercentage } from "~/lib/pgcr/formatting"
import { secondsToHMS } from "~/lib/presentation/formatting"
import { cn } from "~/lib/tw"
import { type RaidHubInstancePlayerExtended } from "~/services/raidhub/types"
import { Avatar, AvatarFallback, AvatarImage } from "~/shad/avatar"
import { CardBanner } from "~/shad/card"
import { PlayerBadge } from "./player-badge"

const statClassName = "text-right text-lg font-bold tabular-nums"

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
        <CardBanner
            image={emblemDefinition ? bungieBannerEmblemUrl(emblemDefinition) : undefined}
            faded={!player.completed}
            role="button"
            tabIndex={0}
            className="hover:bg-raise/40 grid h-16 cursor-pointer grid-cols-[minmax(0,1fr)_3rem_3rem_5.5rem] items-center gap-2 px-3 md:grid-cols-[minmax(0,1fr)_5rem_5rem_5rem_6rem_9rem] md:px-4"
            onClick={() => query.set("player", player.playerInfo.membershipId)}
            onKeyDown={e => {
                if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault()
                    query.set("player", player.playerInfo.membershipId)
                }
            }}>
            <div className="flex min-w-0 items-center gap-3">
                <Avatar
                    className={cn("hidden size-8 shrink-0 rounded-sm md:flex", {
                        "opacity-40 grayscale": !player.completed
                    })}>
                    <AvatarImage
                        src={bungieProfileIconUrl(emblemDefinition?.secondaryOverlay)}
                        alt={displayName}
                    />
                    <AvatarFallback className="bg-raise rounded-sm text-xs">
                        {displayName.charAt(0).toLocaleUpperCase()}
                    </AvatarFallback>
                </Avatar>

                <span className="flex shrink-0 items-center gap-1">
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
                                            "size-6",
                                            player.completed
                                                ? "text-muted-foreground"
                                                : "text-subtle"
                                        )}
                                    />
                                </span>
                            )
                        })}
                </span>

                <span
                    className={cn(
                        "min-w-0 truncate text-lg font-semibold",
                        player.completed ? "text-foreground" : "text-subtle"
                    )}>
                    {displayName}
                </span>

                <span className="hidden shrink-0 items-center gap-2 md:flex">
                    {mvp === player.playerInfo.membershipId && <PlayerBadge variant="mvp" />}
                    {player.isFirstClear && <PlayerBadge variant="firstClear" />}
                    {data.completed && !player.completed && <PlayerBadge variant="dnf" />}
                </span>

                <Link
                    href={`/profile/${player.playerInfo.membershipId}`}
                    title="View profile"
                    aria-label={`View ${displayName}'s profile`}
                    className="text-subtle hover:text-foreground ml-auto shrink-0"
                    onClick={e => e.stopPropagation()}>
                    <LinkIcon className="size-4" />
                </Link>
            </div>
            <span className={cn(statClassName, !player.completed && "text-subtle")}>
                {stats.kills.toLocaleString()}
            </span>
            <span className={cn(statClassName, !player.completed && "text-subtle")}>
                {stats.deaths.toLocaleString()}
            </span>
            <span
                className={cn(
                    statClassName,
                    "hidden md:block",
                    !player.completed && "text-subtle"
                )}>
                {stats.assists.toLocaleString()}
            </span>
            <span
                className={cn(statClassName, "hidden md:block", !player.completed && "text-subtle")}
                title="(Kills + assists) / team kills. Participation rate, not a share that sums to 100%.">
                {killSharePct.toFixed(1)}%
            </span>
            <span
                className={cn("text-right tabular-nums", !player.completed && "text-subtle")}
                title={
                    activityPercentage != null
                        ? `Present for ${activityPercentage}% of the activity`
                        : "Time played may be capped; participation percentage unavailable"
                }>
                <span className={cn(statClassName, "block text-base md:text-lg")}>
                    {secondsToHMS(timePlayed, false)}
                </span>
                {activityPercentage != null && (
                    <span className="text-subtle block text-xs">{activityPercentage}%</span>
                )}
            </span>
        </CardBanner>
    )
}
