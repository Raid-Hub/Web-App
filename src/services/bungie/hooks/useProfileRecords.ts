import { useQuery, type UseQueryOptions } from "@tanstack/react-query"
import { getProfile } from "bungie-net-core/endpoints/Destiny2"
import type { BungieMembershipType } from "bungie-net-core/models"
import type { DestinyProfileResponse } from "bungie-net-core/models/Destiny/Responses/DestinyProfileResponse"
import { useBungieClient } from "~/components/providers/session/BungieClientProvider"

export const useProfileRecords = <T = DestinyProfileResponse<[900]>>(
    params: {
        destinyMembershipId: string
        membershipType: BungieMembershipType
    },
    opts?: UseQueryOptions<DestinyProfileResponse<[900]>, Error, T>
) => {
    const bungieClient = useBungieClient()
    const isClient = typeof window !== "undefined"

    return useQuery<DestinyProfileResponse<[900]>, Error, T>({
        queryKey: ["bungie", "profile", "records", params],
        queryFn: () =>
            getProfile(bungieClient, {
                ...params,
                components: [900]
            }).then(res => res.Response),
        ...opts,
        enabled: isClient && (opts?.enabled ?? true)
    })
}
