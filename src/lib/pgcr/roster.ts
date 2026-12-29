import { generateSortScore } from "~/lib/pgcr/riis"
import { type PlayerStats } from "~/lib/pgcr/types"
import { type RaidHubInstanceExtended } from "~/services/raidhub/types"

type Player = RaidHubInstanceExtended["players"][number]

/** True only when the API marked this run player as an excluded taxi. Missing counts as false. */
export const isExcludedTaxiPlayer = (player: { isExcludedTaxi?: boolean | null }) =>
    player.isExcludedTaxi === true

/** Run players who count as the team: everyone except an excluded taxi. */
export const teamPlayers = <T extends { isExcludedTaxi?: boolean | null }>(players: readonly T[]) =>
    players.filter(player => !isExcludedTaxiPlayer(player))

export const mergeCharacterStats = (player: Player): PlayerStats =>
    player.characters.reduce(
        (acc, character) => ({
            kills: acc.kills + character.kills,
            deaths: acc.deaths + character.deaths,
            assists: acc.assists + character.assists,
            precisionKills: acc.precisionKills + character.precisionKills,
            superKills: acc.superKills + character.superKills,
            meleeKills: acc.meleeKills + character.meleeKills,
            grenadeKills: acc.grenadeKills + character.grenadeKills,
            timePlayedSeconds: acc.timePlayedSeconds + character.timePlayedSeconds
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

/** Players in page order: finishers first, then by sort score. */
export const rankPlayers = (players: readonly Player[], options = { capTPS: true }) =>
    players
        .map(player => ({ player, score: generateSortScore(player, options) }))
        .sort((a, b) =>
            a.player.completed === b.player.completed
                ? b.score - a.score
                : a.player.completed
                  ? -1
                  : 1
        )

export const getMvpId = (
    data: Pick<RaidHubInstanceExtended, "completed" | "playerCount">,
    ranked: ReturnType<typeof rankPlayers>
) =>
    data.completed && data.playerCount > 2
        ? (ranked[0]?.player.playerInfo.membershipId ?? null)
        : null

/** A player's kills and assists as a percentage of the team's kills. */
export const getKillShare = (stats: Pick<PlayerStats, "kills" | "assists">, teamKills: number) =>
    teamKills > 0 ? ((stats.kills + stats.assists) / teamKills) * 100 : 0
