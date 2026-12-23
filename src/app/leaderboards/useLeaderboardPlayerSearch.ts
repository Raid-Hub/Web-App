import { useMutation, useQueryClient, type QueryKey } from "@tanstack/react-query"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { useQueryParams } from "~/hooks/util/useQueryParams"
import leaderboards from "~/messages/en/leaderboards.json"
import { type RaidHubLeaderboardData } from "~/services/raidhub/types"

export const useLeaderboardPlayerSearch = ({
    queryKeyWithoutPage,
    mutationFn
}: {
    mutationFn: (membershipId: string) => Promise<RaidHubLeaderboardData>
    queryKeyWithoutPage: QueryKey
}) => {
    const { tx, remove } = useQueryParams<{ page: string; position: string }>()
    const queryClient = useQueryClient()
    const { t } = useTranslations("leaderboards", leaderboards)

    return useMutation({
        mutationKey: [...queryKeyWithoutPage, "search"],
        mutationFn: mutationFn,
        onMutate: () => {
            remove("position")
        },
        onSuccess: (data, q) => {
            const qk = Array.from(queryKeyWithoutPage)
            qk.push(data.page)

            queryClient.setQueryData<RaidHubLeaderboardData>(qk, data)

            const position = data.entries.find(e => {
                if ("playerInfo" in e) {
                    return e.playerInfo.membershipId === q
                } else {
                    return e.players.some(e => e.membershipId === q)
                }
            })?.position

            tx(
                ({ set }) => {
                    if (position) {
                        set("position", String(position))
                    } else {
                        alert(t("search.playerMissing"))
                    }
                    set("page", String(data.page))
                },
                {
                    history: true
                }
            )
        }
    })
}
