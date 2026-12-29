import { getBungieDisplayName } from "~/lib/destiny"
import { teamPlayers } from "~/lib/pgcr/roster"
import type { RaidHubInstanceExtended, RaidHubInstanceForPlayer } from "~/services/raidhub/types"

export type DotActivityFilters = {
    player: string
    characterClass: "all" | "titan" | "hunter" | "warlock"
    from: string
    to: string
    activityType: "all" | "checkpoint" | "full"
    hideViewed: boolean
}

export const DEFAULT_DOT_ACTIVITY_FILTERS: DotActivityFilters = {
    player: "",
    characterClass: "all",
    from: "",
    to: "",
    activityType: "all",
    hideViewed: false
}

export function parseDotActivityFilters(raw: string | null): DotActivityFilters {
    if (!raw) return DEFAULT_DOT_ACTIVITY_FILTERS
    try {
        const value: unknown = JSON.parse(raw)
        if (!value || typeof value !== "object") return DEFAULT_DOT_ACTIVITY_FILTERS
        const filters = value as Partial<DotActivityFilters>
        return {
            player: typeof filters.player === "string" ? filters.player : "",
            characterClass:
                filters.characterClass === "titan" ||
                filters.characterClass === "hunter" ||
                filters.characterClass === "warlock"
                    ? filters.characterClass
                    : "all",
            from: typeof filters.from === "string" ? filters.from : "",
            to: typeof filters.to === "string" ? filters.to : "",
            activityType:
                filters.activityType === "checkpoint" || filters.activityType === "full"
                    ? filters.activityType
                    : "all",
            hideViewed: filters.hideViewed === true
        }
    } catch {
        return DEFAULT_DOT_ACTIVITY_FILTERS
    }
}

const CLASS_HASHES: Record<Exclude<DotActivityFilters["characterClass"], "all">, number> = {
    titan: 3655393761,
    hunter: 671679327,
    warlock: 2271682572
}

export function matchesDotActivity(
    activity: RaidHubInstanceForPlayer,
    teams: ReadonlyMap<string, RaidHubInstanceExtended>,
    filters: DotActivityFilters,
    viewed: ReadonlySet<string>
): boolean {
    if (filters.hideViewed && viewed.has(activity.instanceId)) return false

    const date = activity.dateCompleted.slice(0, 10)
    if (filters.from && date < filters.from) return false
    if (filters.to && date > filters.to) return false

    if (filters.activityType === "checkpoint" && activity.fresh !== false) return false
    if (
        filters.activityType === "full" &&
        (activity.fresh !== true || !activity.player.completed)
    ) {
        return false
    }

    const playerQuery = filters.player.trim().toLocaleLowerCase()
    const classHash = filters.characterClass === "all" ? null : CLASS_HASHES[filters.characterClass]
    if (!playerQuery && classHash === null) return true

    const team = teams.get(activity.instanceId)
    if (!team) return true

    const players = teamPlayers(team.players)
    const matchesPlayer =
        !playerQuery ||
        players.some(player =>
            [
                player.playerInfo.membershipId,
                getBungieDisplayName(player.playerInfo),
                getBungieDisplayName(player.playerInfo, { excludeCode: true })
            ].some(value => value.toLocaleLowerCase().includes(playerQuery))
        )
    const matchesClass =
        classHash === null ||
        players.some(player =>
            player.characters.some(character => character.classHash === classHash)
        )
    return matchesPlayer && matchesClass
}
