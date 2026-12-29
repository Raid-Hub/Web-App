import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useSession } from "~/hooks/app/useSession"
import { getRaidHubApi, postRaidHubApi } from "./common"

const taxiAccountsQueryKey = ["raidhub", "taxi-accounts"] as const

const useAdminHeaders = () => {
    const token = useSession().data?.raidHubAccessToken?.value
    return token ? { Authorization: `Bearer ${token}` } : undefined
}

export const useTaxiAccounts = () => {
    const headers = useAdminHeaders()
    return useQuery({
        queryKey: taxiAccountsQueryKey,
        queryFn: () =>
            getRaidHubApi("/admin/taxis/", null, null, { headers }).then(
                res => res.response.accounts
            ),
        enabled: !!headers
    })
}

export const useTaxiAccount = (membershipId: string | null) => {
    const headers = useAdminHeaders()
    return useQuery({
        queryKey: [...taxiAccountsQueryKey, membershipId] as const,
        queryFn: () =>
            getRaidHubApi("/admin/taxis/{membershipId}", { membershipId: membershipId! }, null, {
                headers
            }).then(res => res.response),
        enabled: !!membershipId && !!headers
    })
}

export const useDecideTaxiAccount = (opts: {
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
                "/admin/taxis/{membershipId}",
                "put",
                { status },
                { membershipId },
                null,
                { headers }
            ),
        onSuccess: async () => {
            await queryClient.invalidateQueries({ queryKey: taxiAccountsQueryKey })
            opts.onSuccess()
        },
        onError: opts.onError
    })
}

export const useDeleteTaxiAccount = (opts: {
    onSuccess: () => void
    onError: (error: Error) => void
}) => {
    const headers = useAdminHeaders()
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: (membershipId: string) =>
            postRaidHubApi(
                "/admin/taxis/{membershipId}",
                "delete",
                undefined as never,
                { membershipId },
                null,
                { headers }
            ),
        onSuccess: async () => {
            await queryClient.invalidateQueries({ queryKey: taxiAccountsQueryKey })
            opts.onSuccess()
        },
        onError: opts.onError
    })
}
