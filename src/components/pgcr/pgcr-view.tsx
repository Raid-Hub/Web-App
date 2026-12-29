"use client"

import { Collection } from "@discordjs/collection"
import { useMemo } from "react"
import { ClientStateManager } from "~/hooks/pgcr/ClientStateManager"
import { type MultiInstanceTimelineSegment } from "~/lib/multi/multi-types"
import { getMvpId, mergeCharacterStats, rankPlayers, teamPlayers } from "~/lib/pgcr/roster"
import { type RaidHubInstanceExtended } from "~/services/raidhub/types"
import { Card } from "~/shad/card"
import { PGCRHeader } from "./pgcr-header"
import { PGCRMultiTimeline } from "./pgcr-multi-timeline"
import { PGCRPlayers } from "./pgcr-players"
import { PlayerDetailsPanelWrapper } from "./player-details-panel"

const defaultSortScoreOptions = { capTPS: true }

interface PGCRProps {
    data: RaidHubInstanceExtended
    /** Merged multi-instance sessions use uncapped time in RIIS (matches legacy multi combinator). */
    sortScoreOptions?: { capTPS: boolean }
    multiTimeline?: MultiInstanceTimelineSegment[]
    allowsReporting?: boolean
}

export default function PGCR({
    data,
    sortScoreOptions = defaultSortScoreOptions,
    multiTimeline,
    allowsReporting = true
}: PGCRProps) {
    const players = useMemo(() => teamPlayers(data.players), [data.players])
    const ranked = useMemo(
        () => rankPlayers(players, sortScoreOptions),
        [players, sortScoreOptions]
    )
    const sortScores = useMemo(
        () =>
            new Collection(
                ranked.map(({ player, score }) => [
                    player.playerInfo.membershipId,
                    { completed: player.completed, score }
                ])
            ),
        [ranked]
    )

    const playerMergedStats = useMemo(
        () =>
            new Collection(
                players.map(
                    player => [player.playerInfo.membershipId, mergeCharacterStats(player)] as const
                )
            ),
        [players]
    )

    const mvp = useMemo(() => getMvpId(data, ranked), [data, ranked])
    const scores = useMemo(() => Array.from(sortScores.entries()), [sortScores])
    const playerStatsMerged = useMemo(
        () => Array.from(playerMergedStats.entries()),
        [playerMergedStats]
    )

    return (
        <ClientStateManager
            data={data}
            mvp={mvp}
            scores={scores}
            playerStatsMerged={playerStatsMerged}
            allowsReporting={allowsReporting}>
            <Card variant="ledger" className="mx-auto w-full max-w-274 gap-0">
                <PGCRHeader />

                {multiTimeline && multiTimeline.length > 1 && (
                    <PGCRMultiTimeline segments={multiTimeline} />
                )}

                <PGCRPlayers
                    data={data}
                    playerMergedStats={playerMergedStats}
                    sortScores={sortScores}
                    mvp={mvp}
                />
            </Card>

            <PlayerDetailsPanelWrapper />
        </ClientStateManager>
    )
}
