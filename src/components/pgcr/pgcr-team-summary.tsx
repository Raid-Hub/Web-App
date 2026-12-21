"use client"

import { usePGCRContext } from "~/hooks/pgcr/ClientStateManager"
import { type RaidHubInstancePlayerExtended } from "~/services/raidhub/types"
import { Avatar, AvatarFallback, AvatarImage } from "~/shad/avatar"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "~/shad/table"
import { bungieProfileIconUrl, getBungieDisplayName } from "~/util/destiny"

export interface ColumnLeaderEntry {
    player: RaidHubInstancePlayerExtended
    value: string
    shareLabel?: string
    caption?: string
}

export interface TeamSummaryColumn {
    label: string
    teamValue: string
    leaders: ColumnLeaderEntry[]
}

interface PGCRTeamSummaryProps {
    mvp?: RaidHubInstancePlayerExtended
    columns: TeamSummaryColumn[]
}

export function PGCRTeamSummary({ mvp, columns }: PGCRTeamSummaryProps) {
    return (
        <Table>
            <TableHeader>
                <TableRow>
                    <TableHead>Stat</TableHead>
                    <TableHead numeric>Team</TableHead>
                    <TableHead>Leader</TableHead>
                    <TableHead numeric>Value</TableHead>
                    <TableHead numeric>Share</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {columns.map(column =>
                    column.leaders.map((leader, index) => (
                        <TableRow
                            key={`${column.label}-${leader.player.playerInfo.membershipId}-${leader.caption ?? index}`}>
                            {index === 0 && (
                                <>
                                    <TableCell
                                        rowSpan={column.leaders.length}
                                        className="text-muted-foreground py-2">
                                        {column.label}
                                    </TableCell>
                                    <TableCell
                                        numeric
                                        rowSpan={column.leaders.length}
                                        className="py-2">
                                        {column.teamValue}
                                    </TableCell>
                                </>
                            )}
                            <TableCell className="py-2">
                                <PlayerButton player={leader.player} caption={leader.caption} />
                            </TableCell>
                            <TableCell numeric className="py-2">
                                {leader.value}
                            </TableCell>
                            <TableCell numeric className="text-subtle py-2">
                                {leader.shareLabel}
                            </TableCell>
                        </TableRow>
                    ))
                )}
                {mvp && (
                    <TableRow>
                        <TableCell className="text-raidhub py-2 font-semibold">MVP</TableCell>
                        <TableCell className="py-2" />
                        <TableCell colSpan={3} className="py-2">
                            <PlayerButton player={mvp} />
                        </TableCell>
                    </TableRow>
                )}
            </TableBody>
        </Table>
    )
}

const PlayerButton = ({
    player,
    caption
}: {
    player: RaidHubInstancePlayerExtended
    caption?: string
}) => {
    const { query } = usePGCRContext()
    const displayName = getBungieDisplayName(player.playerInfo, { excludeCode: true })

    return (
        <button
            type="button"
            onClick={() => query.set("player", player.playerInfo.membershipId)}
            className="hover:text-foreground flex max-w-[12rem] cursor-pointer items-center gap-2 text-left">
            <Avatar className="size-5">
                <AvatarImage
                    src={bungieProfileIconUrl(player.playerInfo.iconPath)}
                    alt={displayName}
                />
                <AvatarFallback className="bg-raise text-xs">
                    {displayName.charAt(0).toLocaleUpperCase()}
                </AvatarFallback>
            </Avatar>
            <span className="truncate">{displayName}</span>
            {caption && <span className="text-subtle text-xs uppercase">{caption}</span>}
        </button>
    )
}
