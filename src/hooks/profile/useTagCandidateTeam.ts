import { useQuery } from "@tanstack/react-query"
import { ConcurrencyLimit } from "~/lib/ConcurrencyLimit"
import { getRaidHubApi } from "~/services/raidhub/common"

const detailRequests = new ConcurrencyLimit(3)

/** The full team of one clear. Shares its cache key with the PGCR page, and fetches only while enabled. */
export const useTagCandidateTeam = (instanceId: string, enabled: boolean) =>
    useQuery({
        queryKey: ["raidhub", "instance", instanceId] as const,
        queryFn: () =>
            detailRequests.run(() =>
                getRaidHubApi("/instance/{instanceId}", { instanceId }, null).then(
                    res => res.response
                )
            ),
        staleTime: 3600_000,
        enabled
    })
