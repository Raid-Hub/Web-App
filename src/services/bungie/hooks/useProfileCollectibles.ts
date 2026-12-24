import { useQuery, type UseQueryOptions } from "@tanstack/react-query"
import { getProfile } from "bungie-net-core/endpoints/Destiny2"
import type { BungieMembershipType } from "bungie-net-core/models"
import type { DestinyProfileResponse } from "bungie-net-core/models/Destiny/Responses/DestinyProfileResponse"
import { useBungieClient } from "~/components/providers/session/BungieClientProvider"

export const useProfileCollectibles = <T = DestinyProfileResponse<[800]>>(
    params: {
        destinyMembershipId: string
        membershipType: BungieMembershipType
    },
    opts?: UseQueryOptions<DestinyProfileResponse<[800]>, Error, T>
) => {
    const bungieClient = useBungieClient()
    const isClient = typeof window !== "undefined"

    return useQuery<DestinyProfileResponse<[800]>, Error, T>({
        queryKey: ["bungie", "profile", "collectibles", params],
        queryFn: () =>
            getProfile(bungieClient, {
                ...params,
                components: [800]
            }).then(res => res.Response),
        ...opts,
        enabled: isClient && (opts?.enabled ?? true)
    })
}
