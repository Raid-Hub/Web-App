import { useMemo } from "react"
import { usePageProps } from "~/components/PageWrapper"
import { useSession } from "~/hooks/app/useSession"
import { type ProfileProps } from "~/lib/profile/types"
import { trpc } from "~/lib/trpc"

const NO_CHOICES: Readonly<Record<string, string>> = {}

/** The profile owner's chosen instance per tag for one raid, plus the means to change them when the signed-in user owns the profile. */
export const useTagInstanceChoices = (raidId: number) => {
    const { destinyMembershipId, ready } = usePageProps<ProfileProps>()
    const { data: session } = useSession()
    const utils = trpc.useUtils()

    const { data: stored } = trpc.profile.getUnique.useQuery(
        { destinyMembershipId },
        { select: data => data?.tagInstanceOverrides[raidId], enabled: ready }
    )
    const choices = useMemo(() => stored ?? NO_CHOICES, [stored])

    const save = trpc.user.updateProfile.useMutation({
        onSuccess: () => utils.profile.getUnique.invalidate({ destinyMembershipId })
    })

    const isOwner =
        session?.user.profiles.some(p => p.destinyMembershipId === destinyMembershipId) ?? false

    return {
        choices,
        isOwner,
        isSaving: save.isLoading,
        error: save.error?.message ?? null,
        choose: (category: number, instanceId: string | null) =>
            save.mutateAsync({
                destinyMembershipId,
                data: { tagInstanceOverride: { raidId, category, instanceId } }
            })
    }
}
