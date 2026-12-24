import { useMemo } from "react"
import { usePageProps } from "~/components/PageWrapper"
import { type ProfileProps } from "~/lib/profile/types"
import { trpc } from "~/lib/trpc"

const NO_CHOICES: Readonly<Record<string, string>> = {}

/** The instance the profile owner chose per tag for one raid. */
export const useTagInstanceChoices = (raidId: number) => {
    const { destinyMembershipId, ready } = usePageProps<ProfileProps>()

    const { data: stored } = trpc.profile.getUnique.useQuery(
        { destinyMembershipId },
        { select: data => data?.tagInstanceOverrides[raidId], enabled: ready }
    )
    return useMemo(() => stored ?? NO_CHOICES, [stored])
}
