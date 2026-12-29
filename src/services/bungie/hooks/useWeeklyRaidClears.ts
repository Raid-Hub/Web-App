"use client"

import { useQueries } from "@tanstack/react-query"
import { getActivityHistory } from "bungie-net-core/endpoints/Destiny2"
import { DestinyActivityModeType } from "bungie-net-core/models"
import { useCallback, useMemo } from "react"
import { useBungieClient } from "~/components/providers/session/BungieClientProvider"
import { countWeeklyRaidClears, weeklyResetStart } from "~/lib/profile/WeeklyRaidClears"
import type { ProfileProps } from "~/lib/profile/types"
import { useProfile } from "./useProfile"

const HISTORY_PAGE_SIZE = 250

export function useWeeklyRaidClears(
    profile: Pick<ProfileProps, "destinyMembershipId" | "destinyMembershipType">,
    raidIds: readonly number[],
    enabled: boolean
) {
    const bungieClient = useBungieClient()
    const profileQuery = useProfile(
        {
            destinyMembershipId: profile.destinyMembershipId,
            membershipType: profile.destinyMembershipType
        },
        { enabled }
    )
    const characters = Object.values(profileQuery.data?.characters?.data ?? {}).map(character => ({
        characterId: character.characterId,
        classHash: character.classHash
    }))

    const historyQueries = useQueries({
        queries: characters.map(character => ({
            queryKey: [
                "bungie",
                "character",
                "weekly-raid-history",
                profile.destinyMembershipId,
                profile.destinyMembershipType,
                character.characterId
            ] as const,
            queryFn: async () => {
                const now = new Date()
                const resetStart = weeklyResetStart(now).getTime()
                const activities = []
                let page = 0

                while (true) {
                    const response = await getActivityHistory(bungieClient, {
                        characterId: character.characterId,
                        count: HISTORY_PAGE_SIZE,
                        destinyMembershipId: profile.destinyMembershipId,
                        membershipType: profile.destinyMembershipType,
                        mode: DestinyActivityModeType.Raid,
                        page
                    })
                    const pageActivities = response.Response.activities
                    activities.push(...pageActivities)

                    const oldestPeriod = Date.parse(pageActivities.at(-1)?.period ?? "")
                    if (
                        pageActivities.length < HISTORY_PAGE_SIZE ||
                        !Number.isFinite(oldestPeriod) ||
                        oldestPeriod < resetStart
                    ) {
                        break
                    }

                    page += 1
                }

                return {
                    characterId: character.characterId,
                    classHash: character.classHash,
                    activities
                }
            },
            enabled: enabled && profileQuery.isSuccess,
            retry: false,
            refetchInterval: 300_000,
            staleTime: 150_000
        }))
    })

    const isLoading =
        enabled &&
        (profileQuery.isLoading ||
            (profileQuery.isSuccess && historyQueries.some(query => query.isLoading)))
    const hasError = profileQuery.isError || historyQueries.some(query => query.isError)
    const weeklyClears = useMemo(() => {
        if (
            !profileQuery.isSuccess ||
            characters.length === 0 ||
            historyQueries.some(query => !query.isSuccess) ||
            hasError
        ) {
            return null
        }

        const histories = historyQueries.flatMap(query => (query.data ? [query.data] : []))
        return countWeeklyRaidClears(histories, raidIds, new Date())
    }, [characters.length, hasError, historyQueries, profileQuery.isSuccess, raidIds])

    const refresh = useCallback(() => {
        void profileQuery.refetch()
        historyQueries.forEach(query => void query.refetch())
    }, [historyQueries, profileQuery])

    return { weeklyClears, isLoading, refresh }
}
