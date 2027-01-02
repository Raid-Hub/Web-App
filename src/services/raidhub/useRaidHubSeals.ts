import { useQuery } from "@tanstack/react-query"
import { getRaidHubApi } from "./common"

export const useRaidHubSeals = (language: "en" | "es") =>
    useQuery({
        queryKey: ["raidhub", "seals", language],
        queryFn: () =>
            getRaidHubApi("/manifest/seals", null, { language }).then(res => res.response),
        staleTime: 1000 * 60 * 60
    })
