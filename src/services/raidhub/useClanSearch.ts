import { useQuery } from "@tanstack/react-query"
import { getRaidHubApi } from "./common"

export const useClanSearch = (searchTerm: string) =>
    useQuery({
        queryKey: ["raidhub", "clan search", searchTerm] as const,
        queryFn: ({ queryKey, signal }) =>
            getRaidHubApi("/clan/search", null, { query: queryKey[2], count: 5 }, { signal }).then(
                res => res.response.results
            ),
        keepPreviousData: true,
        enabled: searchTerm.length > 0
    })
