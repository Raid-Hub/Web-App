import { notFound, permanentRedirect, RedirectType } from "next/navigation"
import "server-only"
import { primaryMembership } from "~/lib/destiny/bungieAbsence"
import { isValidDestinyMembershipId } from "~/lib/destiny/routeParams"
import { reactRequestDedupe } from "~/lib/react-cache"
import { prefetchDestinyLinkedProfiles, prefetchRaidHubPlayerBasic } from "./prefetch"

/** Which player a profile id names. Ends the request with a 404 or a redirect when it names none or another; a failed lookup throws. */
export const resolveProfile = reactRequestDedupe(async (destinyMembershipId: string) => {
    if (!isValidDestinyMembershipId(destinyMembershipId)) {
        notFound()
    }

    const basic = await prefetchRaidHubPlayerBasic(destinyMembershipId)
    if (basic?.membershipType) {
        return { membershipType: basic.membershipType, basic }
    }

    // Not in the RaidHub database, so only Bungie can say whether the account exists.
    const linked = await prefetchDestinyLinkedProfiles(destinyMembershipId)
    const primary = linked && primaryMembership(linked)

    if (!primary) {
        notFound()
    }
    if (primary.membershipId !== destinyMembershipId) {
        permanentRedirect(`/profile/${primary.membershipId}`, RedirectType.replace)
    }

    return { membershipType: primary.membershipType, basic: null }
})
