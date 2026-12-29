import { useQueries, useQuery } from "@tanstack/react-query"
import { useMemo } from "react"
import { ConcurrencyLimit } from "~/lib/ConcurrencyLimit"
import { getRaidHubApi } from "~/services/raidhub/common"
import { type RaidHubInstanceExtended } from "~/services/raidhub/types"

class TagTeamRequests {
    private readonly limit = new ConcurrencyLimit(4)

    load(instanceId: string) {
        return this.limit.run(() =>
            getRaidHubApi("/instance/{instanceId}", { instanceId }, null).then(res => res.response)
        )
    }
}

const teamRequests = new TagTeamRequests()

const teamQuery = (instanceId: string, enabled: boolean) => ({
    queryKey: ["raidhub", "instance", instanceId] as const,
    queryFn: () => teamRequests.load(instanceId),
    staleTime: 3600_000,
    enabled
})

/** The full team of one clear. Shares its cache key with the PGCR page, and fetches only while enabled. */
export const useTagCandidateTeam = (instanceId: string, enabled: boolean) =>
    useQuery(teamQuery(instanceId, enabled))

/** The teams of several clears loaded through the shared request queue, keyed by instance id as they arrive. */
export const useTagCandidateTeams = (instanceIds: readonly string[], enabled: boolean) => {
    const results = useQueries({ queries: instanceIds.map(id => teamQuery(id, enabled)) })
    return useMemo(() => {
        const teams = new Map<string, RaidHubInstanceExtended>()
        results.forEach((result, i) => {
            if (result.data) teams.set(instanceIds[i], result.data)
        })
        return teams
    }, [results, instanceIds])
}
