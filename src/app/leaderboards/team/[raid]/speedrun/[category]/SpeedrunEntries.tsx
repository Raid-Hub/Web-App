"use client"

import { type QueryKey } from "@tanstack/react-query"
import Image from "next/image"
import { LeaderboardEntries } from "~/app/leaderboards/LeaderboardEntries"
import { LeaderboardEntriesLoading } from "~/app/leaderboards/LeaderboardEntriesLoading"
import { useLeaderboard } from "~/app/leaderboards/useLeaderboard"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { bungieProfileIconUrl } from "~/lib/destiny"
import { o } from "~/lib/o"
import { buildSpeedrunComPageUrl } from "~/lib/speedrun/speedrun-com-board"
import { SpeedrunPlacementIcons, type RTABoardCategory } from "~/lib/speedrun/speedrun-com-mappings"
import { trpc } from "~/lib/trpc"
import speedrunLeaderboards from "~/messages/en/speedrun-leaderboards.json"
import { getSpeedrunComLeaderboard } from "~/services/speedrun-com/getSpeedrunComLeaderboard"
import { type LeaderboardEntry } from "../../../../LeaderboardEntries"
import { SpeedrunComErrorState } from "./SpeedrunComErrorState"
import { useSpeedrunBoardSelection } from "./useSpeedrunBoardSelection"

export const SpeedrunEntries = (props: {
    raidPath: string
    category?: RTABoardCategory
    queryKey: QueryKey
}) => {
    const { t } = useTranslations("speedrun-leaderboards", speedrunLeaderboards)
    const { selection } = useSpeedrunBoardSelection(props.raidPath, props.category)
    const boardUrl = buildSpeedrunComPageUrl(props.raidPath, props.category, selection).toString()
    const query = useLeaderboard({
        queryKey: [...props.queryKey, selection, 1],
        suspense: false,
        queryFn: () =>
            getSpeedrunComLeaderboard({
                raid: props.raidPath,
                category: props.category,
                selection
            }),
        select: (
            data
        ): Extract<
            LeaderboardEntry,
            {
                type: "team"
            }
        >[] => {
            const playersDict = new Map(data?.players.data.map(p => [p.id, p]))
            return (
                data?.runs.map(({ place, run }) => ({
                    id: run.id,
                    type: "team",
                    rank: place,
                    value: run.times.primary_t,
                    position: place,
                    url: run.weblink,
                    valueFormat: "duration",
                    team: run.players.map(player => {
                        if (player.rel === "guest") {
                            return {
                                id: `guest:${player.name}`,
                                isGuest: true,
                                displayName: player.name
                            }
                        }
                        const playerData = playersDict.get(player.id)!
                        return {
                            id: player.id,
                            displayName: playerData.names.international,
                            iconUrl: playerData.assets?.image?.uri ?? undefined,
                            url: playerData.weblink
                        }
                    })
                })) ?? []
            )
        }
    })
    const speedrunPlayerIds = [
        ...new Set(
            query.data?.flatMap(entry =>
                entry.team.flatMap(player => ("isGuest" in player ? [] : player.id))
            ) ?? []
        )
    ]
    const linkedPlayers = trpc.speedrun.getDestinyPlayers.useQuery(
        { playerIds: speedrunPlayerIds },
        { enabled: speedrunPlayerIds.length > 0 }
    )

    const icons = o.mapValues(SpeedrunPlacementIcons.variants, (place, path) => (
        <Image
            alt={place}
            src={SpeedrunPlacementIcons.base + path}
            unoptimized
            width={30}
            height={30}
        />
    ))

    if (query.isError) {
        return <SpeedrunComErrorState error={query.error} boardUrl={boardUrl} />
    }

    if (query.isFetching || query.isLoading) {
        return <LeaderboardEntriesLoading />
    }

    if (!query.data?.length) {
        return <p className="text-muted-foreground py-2 text-center text-sm">{t("empty")}</p>
    }

    const linkedPlayersById = new Map(
        linkedPlayers.data?.map(player => [player.speedrunPlayerId, player])
    )
    const entries = query.data.map(entry => ({
        ...entry,
        team: entry.team.map(player => {
            const linkedPlayer = linkedPlayersById.get(player.id)
            return linkedPlayer
                ? {
                      ...player,
                      displayName: linkedPlayer.displayName,
                      iconUrl: bungieProfileIconUrl(linkedPlayer.iconPath),
                      url: `/profile/${linkedPlayer.destinyMembershipId}`
                  }
                : player
        })
    }))

    return <LeaderboardEntries entries={entries} icons={icons} />
}
