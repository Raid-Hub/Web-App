import { usePageProps } from "~/components/PageWrapper"
import { type ProfileProps } from "~/lib/profile/types"
import { trpc } from "~/lib/trpc"

/** The DIM loadouts the profile owner attached to their runs, keyed by instance id. */
export const useInstanceLoadouts = () => {
    const { destinyMembershipId, ready } = usePageProps<ProfileProps>()

    return trpc.profile.getUnique.useQuery(
        { destinyMembershipId },
        { select: data => data?.instanceLoadouts, enabled: ready }
    ).data
}
