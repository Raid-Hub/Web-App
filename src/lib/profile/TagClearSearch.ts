import { getBungieDisplayName } from "~/lib/destiny"
import { teamPlayers } from "~/lib/pgcr/roster"
import {
    type RaidHubInstanceExtended,
    type RaidHubInstanceForPlayer
} from "~/services/raidhub/types"

export type TagClearSearchResult = {
    /** Clears that match, plus clears whose team has not loaded yet and so cannot be ruled out. */
    visible: readonly RaidHubInstanceForPlayer[]
    loaded: number
    total: number
    /** True once every team has loaded and none matched. */
    noMatch: boolean
}

/** Finds clears by a teammate's Bungie name or by a class anyone played, using the instance detail of each clear. */
export class TagClearSearch {
    constructor(
        private readonly ownerMembershipId: string,
        private readonly classNameOf: (classHash: number | null) => string
    ) {}

    matches(team: RaidHubInstanceExtended, query: string) {
        const needle = query.trim().toLocaleLowerCase()
        if (!needle) return true
        return teamPlayers(team.players).some(player => {
            const names =
                player.playerInfo.membershipId === this.ownerMembershipId
                    ? []
                    : [
                          getBungieDisplayName(player.playerInfo),
                          getBungieDisplayName(player.playerInfo, { excludeCode: true })
                      ]
            const classes = player.characters.map(c => this.classNameOf(c.classHash))
            return [...names, ...classes].some(text => text.toLocaleLowerCase().includes(needle))
        })
    }

    /** A real teammate name and class from one clear's team, for hinting what the search finds; the owner is never used. */
    example(team: RaidHubInstanceExtended | undefined) {
        const teammate = teamPlayers(team?.players ?? []).find(
            p => p.playerInfo.membershipId !== this.ownerMembershipId
        )
        if (!teammate) return null
        return {
            name: getBungieDisplayName(teammate.playerInfo, { excludeCode: true }),
            className: this.classNameOf(teammate.characters[0]?.classHash ?? null)
        }
    }

    search(
        candidates: readonly RaidHubInstanceForPlayer[],
        teams: ReadonlyMap<string, RaidHubInstanceExtended>,
        query: string
    ): TagClearSearchResult {
        if (!query.trim()) {
            return {
                visible: candidates,
                loaded: candidates.length,
                total: candidates.length,
                noMatch: false
            }
        }
        const loaded = candidates.filter(c => teams.has(c.instanceId)).length
        const visible = candidates.filter(c => {
            const team = teams.get(c.instanceId)
            return !team || this.matches(team, query)
        })
        return {
            visible,
            loaded,
            total: candidates.length,
            noMatch: loaded === candidates.length && visible.length === 0
        }
    }
}
