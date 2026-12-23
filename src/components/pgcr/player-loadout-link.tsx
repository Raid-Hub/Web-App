import { trpc } from "~/lib/trpc"

/** The DIM loadout the player attached to this instance, shown to every visitor; the stored URL was checked when the profile was read. */
export const PlayerLoadoutLink = ({
    membershipId,
    instanceId
}: {
    membershipId: string
    instanceId: string
}) => {
    const { data: loadout } = trpc.profile.getUnique.useQuery(
        { destinyMembershipId: membershipId },
        { select: profile => profile?.instanceLoadouts[instanceId] }
    )

    if (!loadout) return null

    return (
        <a
            href={loadout.url}
            target="_blank"
            rel="noopener noreferrer"
            title={loadout.note ? `DIM loadout: ${loadout.note}` : "Open this loadout in DIM"}
            className="text-hyperlink shrink-0 text-xs font-semibold hover:underline">
            Loadout
        </a>
    )
}
