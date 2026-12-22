import { useQuery } from "@tanstack/react-query"
import type { SpeedrunCategoryResponse } from "~/types/speedrun-com"
import { baseUrl } from "./baseUrl"
import { readSpeedrunComErrorMessage, SpeedrunComError } from "./SpeedrunComError"

export const useSpeedrunComRules = (params: { categoryId: string; boardUrl: string }) => {
    return useQuery({
        queryKey: ["speedrun-com", "rules", params.categoryId] as const,
        queryFn: async ({ queryKey }) => {
            const url = new URL(`/api/v1/categories/${queryKey[2]}`, baseUrl)
            const response = await fetch(url)
            if (!response.ok) {
                throw new SpeedrunComError({
                    status: response.status,
                    statusText: response.statusText,
                    speedrunMessage: await readSpeedrunComErrorMessage(response),
                    boardUrl: params.boardUrl
                })
            }
            const { data } = (await response.json()) as SpeedrunCategoryResponse
            return data
        },
        staleTime: 3600_000,
        select: data => data.rules
    })
}
