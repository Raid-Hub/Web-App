import { usePageProps } from "~/components/PageWrapper"
import { FlawlessTriumphs } from "~/lib/profile/FlawlessTriumphs"
import { type ProfileProps } from "~/lib/profile/types"
import { useProfileRecords } from "~/services/bungie/hooks"

/** Activity ids whose flawless triumph the player holds; null or undefined while unknown. */
export const useFlawlessTriumphs = () => {
    const { destinyMembershipId, destinyMembershipType, ready } = usePageProps<ProfileProps>()

    return useProfileRecords(
        { destinyMembershipId, membershipType: destinyMembershipType },
        { enabled: ready, staleTime: 1000 * 60 * 10, select: FlawlessTriumphs.earned }
    ).data
}
