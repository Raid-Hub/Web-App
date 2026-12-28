import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useSession } from "~/hooks/app/useSession"
import { getRaidHubApi, postRaidHubApi } from "./common"

const botAccountsQueryKey = ["raidhub", "bot-accounts"] as const

const useAdminHeaders = () => {
    const token = useSession().data?.raidHubAccessToken?.value
    return token ? { Authorization: `Bearer ${token}` } : undefined
}

export const useBotAccounts = () => {
    const headers = useAdminHeaders()
    return useQuery({
        queryKey: botAccountsQueryKey,
        queryFn: () =>
            getRaidHubApi("/admin/bots/", null, null, { headers }).then(
                res => res.response.accounts
            ),
        enabled: !!headers
    })
}

export const useBotAccount = (membershipId: string | null) => {
    const headers = useAdminHeaders()
    return useQuery({
        queryKey: [...botAccountsQueryKey, membershipId] as const,
        queryFn: () =>
            getRaidHubApi("/admin/bots/{membershipId}", { membershipId: membershipId! }, null, {
                headers
            }).then(res => res.response),
        enabled: !!membershipId && !!headers
    })
}

export const useDecideBotAccount = (opts: {
    onSuccess: () => void
    onError: (error: Error) => void
}) => {
    const headers = useAdminHeaders()
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: ({
            membershipId,
            status
        }: {
            membershipId: string
            status: "approved" | "rejected"
        }) =>
            postRaidHubApi(
                "/admin/bots/{membershipId}",
                "put",
                { status },
                { membershipId },
                null,
                { headers }
            ),
        onSuccess: async () => {
            await queryClient.invalidateQueries({ queryKey: botAccountsQueryKey })
            opts.onSuccess()
        },
        onError: opts.onError
    })
}
