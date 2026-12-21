import { useQuery } from "@tanstack/react-query"
import { getRaidHubApi } from "./common"
import { type RaidHubStatusResponse } from "./types"

// Poll interval for states that render no banner on their own
const HEALTHY_INTERVAL = 300_000

export const useRaidHubStatus = () =>
    useQuery<RaidHubStatusResponse, Error>({
        queryKey: ["raidhub", "status"],
        queryFn: ({ signal }) =>
            getRaidHubApi("/status", null, null, { signal }).then(res => res.response),
        meta: { sentryCapture: false },
        staleTime: 10000,
        refetchOnReconnect: true,
        refetchOnMount: true,
        refetchIntervalInBackground: false,
        retry: 3,
        refetchInterval: data => {
            if (!data) return 30_000

            const getAtlasInterval = () => {
                switch (data.AtlasPGCR.status) {
                    case "Crawling":
                        if (
                            data.AtlasPGCR.medianSecondsBehindNow &&
                            data.AtlasPGCR.medianSecondsBehindNow > 60
                        ) {
                            return 30_000
                        }
                        return HEALTHY_INTERVAL
                    case "Idle":
                        return 300_000
                    case "Offline":
                        return 45_000
                    default:
                        return 60_000
                }
            }

            const getFloodgatesInterval = () => {
                switch (data.FloodgatesPGCR.status) {
                    case "Blocked":
                        return 20_000
                    case "Crawling":
                        return 15_000
                    case "Live":
                        return HEALTHY_INTERVAL
                    case "Empty":
                        return 600_000
                }
            }

            return Math.min(getAtlasInterval(), getFloodgatesInterval())
        }
    })
