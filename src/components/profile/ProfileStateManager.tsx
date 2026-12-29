"use client"

import { useQueryClient } from "@tanstack/react-query"
import { useEffect, type ReactNode } from "react"
import { usePageProps } from "~/components/PageWrapper"
import { type ProfileProps } from "~/lib/profile/types"
import { trpc } from "~/lib/trpc"
import { type RaidHubPlayerInfo, type RaidHubPlayerProfileResponse } from "~/services/raidhub/types"

export function ProfileStateManager(props: { children: ReactNode }) {
    // Server side props
    const { destinyMembershipId, ssrAppProfile, ssrRaidHubProfile, ssrRaidHubBasic } =
        usePageProps<ProfileProps>()

    const queryClient = useQueryClient()

    trpc.profile.getUnique.useQuery(
        {
            destinyMembershipId: destinyMembershipId
        },
        // We know the appProfile is ready,
        // so we can use it as initialData without worrying about hydration issues
        { enabled: false, initialData: ssrAppProfile }
    )

    useEffect(() => {
        if (ssrRaidHubProfile) {
            queryClient.setQueryData<RaidHubPlayerProfileResponse>(
                ["raidhub", "player", destinyMembershipId],
                old => old ?? ssrRaidHubProfile
            )
            queryClient.setQueryData<RaidHubPlayerInfo>(
                ["raidhub", "player", "basic", destinyMembershipId],
                old => old ?? ssrRaidHubProfile.playerInfo
            )
        } else if (ssrRaidHubBasic) {
            queryClient.setQueryData<RaidHubPlayerInfo>(
                ["raidhub", "player", "basic", destinyMembershipId],
                old => old ?? ssrRaidHubBasic
            )
        }
    }, [queryClient, destinyMembershipId, ssrRaidHubProfile, ssrRaidHubBasic])

    return <>{props.children}</>
}
