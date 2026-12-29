import { useQuery } from "@tanstack/react-query"
import { getRaidHubApi } from "./common"
import { type RaidHubStatusResponse } from "./types"

const HEALTHY_ATLAS_MAX_LAG_SECONDS = 100
const MAX_POLL_INTERVAL_MS = 5 * 60_000

export const useRaidHubStatus = () =>
    useQuery<RaidHubStatusResponse, Error>({
        queryKey: ["raidhub", "status"],
        queryFn: ({ signal }) =>
            getRaidHubApi("/status", null, null, { signal }).then(res => res.response),
        meta: { sentryCapture: false },
        staleTime: 5 * 60_000,
        refetchOnReconnect: true,
        refetchOnMount: true,
        refetchOnWindowFocus: true,
        refetchIntervalInBackground: false,
        retry: 3,
        refetchInterval: (data, query) => {
            const pollsSoFar = query.state.dataUpdateCount + query.state.errorUpdateCount
            const backoff = (baseMs: number) =>
                Math.min(baseMs * 2 ** Math.max(pollsSoFar - 1, 0), MAX_POLL_INTERVAL_MS)

            if (!data) return backoff(30_000)

            const atlasHealthy =
                data.AtlasPGCR.status === "Crawling" &&
                !!data.AtlasPGCR.medianSecondsBehindNow &&
                data.AtlasPGCR.medianSecondsBehindNow < HEALTHY_ATLAS_MAX_LAG_SECONDS
            const floodgatesHealthy =
                data.FloodgatesPGCR.status === "Live" || data.FloodgatesPGCR.status === "Empty"

            if (atlasHealthy && floodgatesHealthy) return false

            return backoff(data.FloodgatesPGCR.status === "Blocked" ? 20_000 : 45_000)
        }
    })
