import { useMutation, useQueryClient, type QueryKey } from "@tanstack/react-query"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { useQueryParams } from "~/hooks/util/useQueryParams"
import leaderboards from "~/messages/en/leaderboards.json"
import { type RaidHubLeaderboardData } from "~/services/raidhub/types"

type LeaderboardSearchEntry =
    | { position: number; playerInfo: { membershipId: string } }
    | { position: number; players: readonly { membershipId: string }[] }

export const getLeaderboardPlayerPosition = (
    entries: readonly LeaderboardSearchEntry[],
    membershipId: string
) =>
    entries.find(entry =>
        "playerInfo" in entry
            ? entry.playerInfo.membershipId === membershipId
            : entry.players.some(player => player.membershipId === membershipId)
    )?.position

export const useLeaderboardPlayerSearch = ({
    queryKeyWithoutPage,
    mutationFn
}: {
    mutationFn: (membershipId: string) => Promise<RaidHubLeaderboardData>
    queryKeyWithoutPage: QueryKey
}) => {
    const { tx, remove } = useQueryParams<{ page: string; player: string; position: string }>()
    const queryClient = useQueryClient()
    const { t } = useTranslations("leaderboards", leaderboards)

    return useMutation({
        mutationKey: [...queryKeyWithoutPage, "search"],
        mutationFn: mutationFn,
        onMutate: () => {
            remove("position")
            remove("player")
        },
        onSuccess: (data, q) => {
            const qk = Array.from(queryKeyWithoutPage)
            qk.push(data.page)

            queryClient.setQueryData<RaidHubLeaderboardData>(qk, data)

            const position = getLeaderboardPlayerPosition(data.entries, q)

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
