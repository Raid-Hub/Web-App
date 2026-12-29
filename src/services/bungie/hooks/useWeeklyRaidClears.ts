"use client"

import { useQueries } from "@tanstack/react-query"
import { getActivityHistory } from "bungie-net-core/endpoints/Destiny2"
import { useCallback, useMemo } from "react"
import { useRaidHubManifest } from "~/components/providers/RaidHubManifestManager"
import { useBungieClient } from "~/components/providers/session/BungieClientProvider"
import {
    HISTORY_PAGE_SIZE,
    countWeeklyRaidClears,
    fetchRaidHistorySince,
    weeklyResetStart
} from "~/lib/profile/WeeklyRaidClears"
import type { ProfileProps } from "~/lib/profile/types"
import { useProfile } from "./useProfile"

export function useWeeklyRaidClears(
    profile: Pick<ProfileProps, "destinyMembershipId" | "destinyMembershipType">,
    enabled: boolean
) {
    const bungieClient = useBungieClient()
    const { getDefinitionFromHash } = useRaidHubManifest()
    const profileQuery = useProfile(
        {
            destinyMembershipId: profile.destinyMembershipId,
            membershipType: profile.destinyMembershipType
        },
        { enabled }
    )
    const characters = Object.values(profileQuery.data?.characters?.data ?? {})

    const historyQueries = useQueries({
        queries: characters.map(({ characterId, classHash }) => ({
            queryKey: [
                "bungie",
                "character",
                "weekly-raid-history",
                profile.destinyMembershipId,
                profile.destinyMembershipType,
                characterId
            ] as const,
            queryFn: async () => ({
                characterId,
                classHash,
                activities: await fetchRaidHistorySince(
                    page =>
                        getActivityHistory(bungieClient, {
                            characterId,
                            count: HISTORY_PAGE_SIZE,
                            destinyMembershipId: profile.destinyMembershipId,
                            membershipType: profile.destinyMembershipType,
                            mode: 4 /*Raid*/,
                            page
                        }).then(res => res.Response.activities),
                    weeklyResetStart(new Date())
                )
            }),
            enabled,
            refetchInterval: 300_000,
            staleTime: 150_000
        }))
    })

    // useQueries returns a new array every render, so memoize on what it holds
    const historyVersion = historyQueries.map(q => `${q.status}:${q.dataUpdatedAt}`).join()
    const weeklyClears = useMemo(
        () => {
            // A missing character would read as zero clears, so it is all of them or nothing
            if (!historyQueries.every(query => query.isSuccess)) return null

            return countWeeklyRaidClears(
                historyQueries.flatMap(query => (query.data ? [query.data] : [])),
                hash => getDefinitionFromHash(hash)?.activity.id ?? null,
                new Date()
            )
        },
        // eslint-disable-next-line react-hooks/exhaustive-deps
        [historyVersion, getDefinitionFromHash]
    )

    const refresh = useCallback(
        () => {
            void profileQuery.refetch()
            historyQueries.forEach(query => void query.refetch())
        },
        // eslint-disable-next-line react-hooks/exhaustive-deps
        [historyVersion, profileQuery.refetch]
    )

    return { weeklyClears, refresh }
}
