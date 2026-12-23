import { usePageProps } from "~/components/PageWrapper"
import { useSession } from "~/hooks/app/useSession"
import { type ProfileProps } from "~/lib/profile/types"
import { trpc } from "~/lib/trpc"

/** The DIM loadouts the profile owner attached to one raid's tags, plus the means to change them when the signed-in user owns the profile. */
export const useTagLoadouts = (raidId: number) => {
    const { destinyMembershipId, ready } = usePageProps<ProfileProps>()
    const { data: session } = useSession()
    const utils = trpc.useUtils()

    const { data: loadouts } = trpc.profile.getUnique.useQuery(
        { destinyMembershipId },
        { select: data => data?.tagLoadouts[raidId], enabled: ready }
    )

    const save = trpc.user.updateProfile.useMutation({
        onSuccess: () => utils.profile.getUnique.invalidate({ destinyMembershipId })
    })

    const isOwner =
        session?.user.profiles.some(p => p.destinyMembershipId === destinyMembershipId) ?? false

    return {
        loadouts,
        isOwner,
        isSaving: save.isLoading,
        error: save.error?.message ?? null,
        set: (category: number, loadout: { url: string; note?: string } | null) =>
            save.mutateAsync({
                destinyMembershipId,
                data: { tagLoadout: { raidId, category, loadout } }
            })
    }
}
