import { useQuery } from "@tanstack/react-query"
import { useSession } from "~/hooks/app/useSession"
import { RaidHubError } from "./RaidHubError"
import { getRaidHubApi } from "./common"
import { RETRIABLE_RAIDHUB_ERROR_CODES } from "./useRaidHubInstances"

export const useSharedInstances = (
    /** The signed-in viewer's accounts, which are the only ones whose history can be searched. */
    viewerIds: readonly string[],
    otherIds: readonly string[],
    opts: { enabled: boolean }
) => {
    const { data } = useSession()
    const bearerToken = data?.raidHubAccessToken?.value
    const [membershipId, ...linked] = viewerIds

    return useQuery({
        queryKey: ["raidhub", "shared-instances", viewerIds, otherIds],
        queryFn: () =>
            getRaidHubApi(
                "/player/{membershipId}/shared-instances",
                { membershipId },
                {
                    membershipIds: otherIds,
                    linkedMembershipIds: linked.length ? linked : undefined
                },
                { headers: { Authorization: `Bearer ${bearerToken}` } }
            ).then(res => res.response),
        enabled: opts.enabled && !!bearerToken && !!membershipId,
        retry: (failures, error) =>
            failures < 2 &&
            error instanceof RaidHubError &&
            RETRIABLE_RAIDHUB_ERROR_CODES.has(error.errorCode)
    })
}
