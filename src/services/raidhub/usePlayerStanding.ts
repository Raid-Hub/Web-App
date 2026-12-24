import { useQuery } from "@tanstack/react-query"
import { useSession } from "~/hooks/app/useSession"
import { getRaidHubApi } from "./common"

export const playerStandingQueryKey = (membershipId: string) =>
    ["raidhub", "player-standing", membershipId] as const

export const usePlayerStanding = (membershipId: string | null) => {
    const session = useSession()
    const accessToken = session.data?.raidHubAccessToken
    return useQuery({
        queryKey: playerStandingQueryKey(membershipId ?? ""),
        queryFn: () =>
            getRaidHubApi(
                "/admin/reporting/player/{membershipId}",
                { membershipId: membershipId! },
                null,
                {
                    headers: accessToken
                        ? {
                              Authorization: `Bearer ${accessToken.value}`
                          }
                        : {}
                }
            ).then(res => res.response),
        enabled: !!membershipId && !!accessToken
    })
}
