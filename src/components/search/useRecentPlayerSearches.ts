import { useCallback } from "react"
import { useLocalStorage } from "~/hooks/util/useLocalStorage"
import { type RaidHubPlayerInfo } from "~/services/raidhub/types"

export type RecentPlayerSearch = {
    searchDate: string
} & RaidHubPlayerInfo

const defaultRecentSearches: RecentPlayerSearch[] = []

export function useRecentPlayerSearches() {
    const [recentSearches, setRecentSearches] = useLocalStorage(
        "recentPlayerSearchesV2",
        defaultRecentSearches
    )

    const rememberPlayer = useCallback(
        (player: Omit<RecentPlayerSearch, "searchDate">) => {
            setRecentSearches(prev => {
                const filtered = prev.filter(p => p.membershipId !== player.membershipId)
                filtered.unshift({ ...player, searchDate: new Date().toISOString() })
                return filtered.slice(0, 6)
            })
        },
        [setRecentSearches]
    )

    return { recentSearches, rememberPlayer }
}
