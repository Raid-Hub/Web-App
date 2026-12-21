import type { UserInfoCard } from "bungie-net-core/models"

// Determines if the membershipType is the right one
export function isPrimaryCrossSave(
    { crossSaveOverride, membershipType, membershipId }: UserInfoCard,
    forDestinyMembershipId?: string
) {
    return (
        ((!forDestinyMembershipId || forDestinyMembershipId === membershipId) &&
            crossSaveOverride === 0) ||
        crossSaveOverride === membershipType
    )
}
