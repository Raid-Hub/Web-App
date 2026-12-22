import { useQueries, useQuery } from "@tanstack/react-query"
import { useSession } from "~/hooks/app/useSession"
import { getRaidHubApi } from "~/services/raidhub/common"
import { RaidHubError } from "./RaidHubError"
import { type RaidHubPlayerProfileResponse } from "./types"

/** Resolves to null when RaidHub has no record of the player, which is an answer and not a failure. */
async function getPlayerProfile(membershipId: string, headers: HeadersInit) {
    try {
        const res = await getRaidHubApi("/player/{membershipId}/profile", { membershipId }, null, {
            headers
        })
        return res.response
    } catch (error) {
        if (error instanceof RaidHubError && error.errorCode === "PlayerNotFoundError") {
            return null
        }
        throw error
    }
}

export function useRaidHubPlayers(
    membershipIds: string[],
    opts?: {
        enabled?: boolean
    }
) {
    const session = useSession()

    const authHeaders: HeadersInit = session.data?.raidHubAccessToken?.value
        ? {
              Authorization: `Bearer ${session.data.raidHubAccessToken.value}`
          }
        : {}

    const queries = useQueries({
        queries: membershipIds.map(membershipId => ({
            queryFn: () => getPlayerProfile(membershipId, authHeaders),
            queryKey: ["raidhub", "player", membershipId] as const
        })),
        ...opts,
        ...(session.status === "loading" ? { enabled: false } : {})
    })

    const players = queries
        .map(q => q.data)
        .filter((data): data is RaidHubPlayerProfileResponse => !!data)
    const isLoading = queries.some(q => q.isLoading)
    const notFound = membershipIds.filter((_, i) => queries[i]?.data === null)

    return {
        refetch: () => queries.forEach(q => q.refetch()),
        players,
        notFound,
        isLoading,
        errors: queries.map(q => q.error)
    }
}

export const useRaidHubPlayer = (
    membershipId: string,
    opts?: {
        enabled?: boolean
    }
) => {
    const session = useSession()

    const authHeaders: HeadersInit = session.data?.raidHubAccessToken?.value
        ? {
              Authorization: `Bearer ${session.data.raidHubAccessToken.value}`
          }
        : {}

    return useQuery<RaidHubPlayerProfileResponse | null, RaidHubError>({
        queryFn: () => getPlayerProfile(membershipId, authHeaders),
        queryKey: ["raidhub", "player", membershipId] as const,
        ...opts
    })
}
