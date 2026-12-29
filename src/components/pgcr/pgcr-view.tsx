"use client"

import { Collection } from "@discordjs/collection"
import { ClientStateManager } from "~/hooks/pgcr/ClientStateManager"
import { type MultiInstanceTimelineSegment } from "~/lib/multi/multi-types"
import { getMvpId, mergeCharacterStats, rankPlayers, teamPlayers } from "~/lib/pgcr/roster"
import { type RaidHubInstanceExtended } from "~/services/raidhub/types"
import { Card } from "~/shad/card"
import { DotNavigation } from "./dot-navigation"
import { PGCRHeader } from "./pgcr-header"
import { PGCRMultiTimeline } from "./pgcr-multi-timeline"
import { PGCRPlayers } from "./pgcr-players"
import { PlayerDetailsPanelWrapper } from "./player-details-panel"

interface PGCRProps {
    data: RaidHubInstanceExtended
    /** Merged multi-instance sessions use uncapped time in RIIS (matches legacy multi combinator). */
    sortScoreOptions?: { capTPS: boolean }
    multiTimeline?: MultiInstanceTimelineSegment[]
    allowsReporting?: boolean
}

export default function PGCR({
    data,
    sortScoreOptions = { capTPS: true },
    multiTimeline,
    allowsReporting = true
}: PGCRProps) {
    const players = teamPlayers(data.players)
    const ranked = rankPlayers(players, sortScoreOptions)
    const sortScores = new Collection(
        ranked.map(({ player, score }) => [
            player.playerInfo.membershipId,
            { completed: player.completed, score }
        ])
    )

    const playerMergedStats = new Collection(
        players.map(
            player => [player.playerInfo.membershipId, mergeCharacterStats(player)] as const
        )
    )

    const mvp = getMvpId(data, ranked)

    return (
        <ClientStateManager
            data={data}
            mvp={mvp}
            scores={Array.from(sortScores.entries())}
            playerStatsMerged={Array.from(playerMergedStats.entries())}
            allowsReporting={allowsReporting}>
            <Card variant="ledger" className="mx-auto w-full max-w-274 gap-0">
                <DotNavigation />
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
