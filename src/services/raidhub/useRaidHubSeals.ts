import { useQuery } from "@tanstack/react-query"
import { getRaidHubApi } from "./common"

export const useRaidHubSeals = () =>
    useQuery({
        queryKey: ["raidhub", "seals"],
        queryFn: () => getRaidHubApi("/manifest/seals", null, null).then(res => res.response.seals),
        staleTime: 1000 * 60 * 60
    })
