"use client"

import { type Collection } from "@discordjs/collection"
import { FirstClearBanner, PGCRTeamSummary } from "~/components/pgcr/pgcr-team-summary"
import PlayerRow from "~/components/pgcr/player-row"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import {
    formatKdRelativeToAveragePercentage,
    formatTeamSharePercentage
} from "~/lib/pgcr/formatting"
import { type PlayerStats } from "~/lib/pgcr/types"
import players from "~/messages/en/pgcr-players.json"
import { type RaidHubInstanceExtended } from "~/services/raidhub/types"
import { AllPgcrWeaponsWrapper } from "./pgcr-weapons"

interface PGCRPlayersProps {
    data: RaidHubInstanceExtended
    mvp: string | null
    playerMergedStats: Collection<string, PlayerStats>
    sortScores: Collection<
        string,
        {
            completed: boolean
            score: number
        }
    >
}

export const PGCRPlayers = ({ data, mvp, playerMergedStats, sortScores }: PGCRPlayersProps) => {
    const { t } = useTranslations("pgcr-players", players)
    const mvpPlayer = mvp ? data.players.find(p => p.playerInfo.membershipId === mvp)! : null
    const mostKills = playerMergedStats.sort((a, b) => b.kills - a.kills).firstKey()!
    const mostKillsPlayer = data.players.find(p => p.playerInfo.membershipId === mostKills)!
    const mostDeaths = playerMergedStats.sort((a, b) => b.deaths - a.deaths).firstKey()!
    const mostDeathsPlayer = data.players.find(p => p.playerInfo.membershipId === mostDeaths)!
    const mostAssists = playerMergedStats.sort((a, b) => b.assists - a.assists).firstKey()!
    const mostAssistsPlayer = data.players.find(p => p.playerInfo.membershipId === mostAssists)!
    const bestKD = playerMergedStats
        .sort((a, b) => b.kills / (b.deaths || 1) - a.kills / (a.deaths || 1))
        .firstKey()!
    const bestKDPlayer = data.players.find(p => p.playerInfo.membershipId === bestKD)!
    const mostMelee = playerMergedStats.sort((a, b) => b.meleeKills - a.meleeKills).firstKey()!
    const mostMeleePlayer = data.players.find(p => p.playerInfo.membershipId === mostMelee)!
    const mostGrenades = playerMergedStats
        .sort((a, b) => b.grenadeKills - a.grenadeKills)
        .firstKey()!
    const mostGrenadesPlayer = data.players.find(p => p.playerInfo.membershipId === mostGrenades)!
    const mostSuperKills = playerMergedStats.sort((a, b) => b.superKills - a.superKills).firstKey()!
    const mostSuperKillsPlayer = data.players.find(
        p => p.playerInfo.membershipId === mostSuperKills
    )!

    const totals = playerMergedStats.reduce(
        (acc, stats) => ({
            kills: acc.kills + stats.kills,
            deaths: acc.deaths + stats.deaths,
            assists: acc.assists + stats.assists,
            precisionKills: acc.precisionKills + stats.precisionKills,
            superKills: acc.superKills + stats.superKills,
            meleeKills: acc.meleeKills + stats.meleeKills,
            grenadeKills: acc.grenadeKills + stats.grenadeKills,
            timePlayedSeconds: acc.timePlayedSeconds + stats.timePlayedSeconds
        }),
        {
            kills: 0,
            deaths: 0,
            assists: 0,
            precisionKills: 0,
            superKills: 0,
            meleeKills: 0,
            grenadeKills: 0,
            timePlayedSeconds: 0
        }
    )

    const totalKd = totals.kills / (totals.deaths || 1)

    const _bestKdPlayerStats = playerMergedStats.get(bestKD)!
    const bestKd = _bestKdPlayerStats.kills / (_bestKdPlayerStats.deaths || 1)

    const mostKillsValue = playerMergedStats.get(mostKills)!.kills
    const mostDeathsValue = playerMergedStats.get(mostDeaths)!.deaths
    const mostAssistsValue = playerMergedStats.get(mostAssists)!.assists
    const mostMeleeValue = playerMergedStats.get(mostMelee)!.meleeKills
    const mostGrenadesValue = playerMergedStats.get(mostGrenades)!.grenadeKills
    const mostSuperKillsValue = playerMergedStats.get(mostSuperKills)!.superKills

    const teamSummaryColumns = [
        {
            label: t("summary.kills"),
            teamValue: totals.kills.toLocaleString(),
            leaders: [
                {
                    player: mostKillsPlayer,
                    value: mostKillsValue.toLocaleString(),
                    shareLabel: formatTeamSharePercentage(mostKillsValue, totals.kills) ?? undefined
                }
            ]
        },
        {
            label: t("summary.deaths"),
            teamValue: totals.deaths.toLocaleString(),
            leaders: [
                {
                    player: mostDeathsPlayer,
                    value: mostDeathsValue.toLocaleString(),
                    shareLabel:
                        formatTeamSharePercentage(mostDeathsValue, totals.deaths) ?? undefined
                }
            ]
        },
        {
            label: t("summary.assists"),
            teamValue: totals.assists.toLocaleString(),
            leaders: [
                {
                    player: mostAssistsPlayer,
                    value: mostAssistsValue.toLocaleString(),
                    shareLabel:
                        formatTeamSharePercentage(mostAssistsValue, totals.assists) ?? undefined
                }
            ]
        },
        {
            label: t("summary.kd"),
            teamValue: totalKd.toFixed(2),
            leaders: [
                {
                    player: bestKDPlayer,
                    value: bestKd.toFixed(2),
                    shareLabel:
                        formatKdRelativeToAveragePercentage(bestKd, playerMergedStats.values()) ??
                        undefined
                }
            ]
        },
        {
            label: t("summary.meleeKills"),
            teamValue: totals.meleeKills.toLocaleString(),
            leaders: [
                {
                    player: mostMeleePlayer,
                    value: mostMeleeValue.toLocaleString(),
                    shareLabel:
                        formatTeamSharePercentage(mostMeleeValue, totals.meleeKills) ?? undefined
                }
            ]
        },
        {
            label: t("summary.grenadeKills"),
            teamValue: totals.grenadeKills.toLocaleString(),
            leaders: [
                {
                    player: mostGrenadesPlayer,
                    value: mostGrenadesValue.toLocaleString(),
                    shareLabel:
                        formatTeamSharePercentage(mostGrenadesValue, totals.grenadeKills) ??
                        undefined
                }
            ]
        },
        {
            label: t("summary.superKills"),
            teamValue: totals.superKills.toLocaleString(),
            leaders: [
                {
                    player: mostSuperKillsPlayer,
                    value: mostSuperKillsValue.toLocaleString(),
                    shareLabel:
                        formatTeamSharePercentage(mostSuperKillsValue, totals.superKills) ??
                        undefined
                }
            ]
        }
    ]

    const playerList = (
        <div className="divide-rule divide-y">
            {sortScores.map((_, id) => (
                <PlayerRow
                    key={id}
                    player={data.players.find(p => p.playerInfo.membershipId === id)!}
                />
            ))}
        </div>
    )

    return (
        <>
            <div className="overflow-x-auto">
                <div className="min-w-0">
                    <div className="text-subtle border-rule grid h-9 grid-cols-[minmax(0,1fr)_2.5rem_2.5rem] items-center gap-2 border-b px-3 text-xs font-semibold tracking-wider uppercase md:grid-cols-[minmax(0,1fr)_5rem_5rem_5rem_6rem_9rem] md:px-4">
                        <span>{t("table.player")}</span>
                        <span className="text-right">{t("table.kills")}</span>
                        <span className="text-right">{t("table.deaths")}</span>
                        <span className="hidden text-right md:block">{t("table.assists")}</span>
                        <span className="hidden text-right md:block">{t("table.killShare")}</span>
                        <span className="hidden text-right md:block">{t("table.time")}</span>
                    </div>
                    {sortScores.size > 12 ? (
                        <div className="max-h-[calc(12*4rem+12*1px)] overflow-y-auto [scrollbar-color:var(--border)_transparent] [scrollbar-width:thin]">
                            {playerList}
                        </div>
                    ) : (
                        playerList
                    )}
                </div>
            </div>

            {data.playerCount > 1 && (
                <PGCRTeamSummary mvp={mvpPlayer ?? undefined} columns={teamSummaryColumns} />
            )}

            <FirstClearBanner players={data.players.filter(p => p.isFirstClear)} />

            <AllPgcrWeaponsWrapper {...totals} />
        </>
    )
}
