import type { DestinyLinkedProfilesResponse } from "bungie-net-core/models"
import { BungiePlatformError } from "~/models/BungieAPIError"

// UserCannotResolveCentralAccount, GroupNotFound and DestinyAccountNotFound.
const MISSING_CODES = new Set<number>([217, 622, 1601])

/** Whether Bungie answered that the record does not exist, as opposed to failing to answer. A page answers 404 only for the former. */
export function isMissingFromBungie(error: unknown) {
    return error instanceof BungiePlatformError && MISSING_CODES.has(error.ErrorCode)
}

type Membership = Pick<
    DestinyLinkedProfilesResponse["profiles"][number],
    "membershipId" | "membershipType" | "applicableMembershipTypes" | "dateLastPlayed"
>

export function primaryMembership(linked: {
    profiles: Membership[]
    profilesWithErrors: DestinyLinkedProfilesResponse["profilesWithErrors"]
}) {
    const applicable = linked.profiles
        .filter(m => m.applicableMembershipTypes.length > 0)
        .sort(
            (a, b) => new Date(b.dateLastPlayed).getTime() - new Date(a.dateLastPlayed).getTime()
        )[0]

    if (!applicable && linked.profilesWithErrors.length > 0) {
        throw new Error("Bungie could not load this account's memberships")
    }

    return applicable ?? null
}
