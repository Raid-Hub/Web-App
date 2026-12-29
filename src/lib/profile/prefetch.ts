import { getLinkedProfiles } from "bungie-net-core/endpoints/Destiny2"
import { unstable_cache } from "next/cache"
import "server-only"
import { type Session } from "~/lib/auth/session"
import { isMissingFromBungie } from "~/lib/destiny/bungieAbsence"
import { prisma } from "~/lib/server/prisma"
import { ProfileCache } from "~/lib/server/profiles/ProfileCache"
import { ProfileDirectoryFactory } from "~/lib/server/profiles/ProfileDirectoryFactory"

import { reactRequestDedupe } from "~/lib/react-cache"
import { pageReadFetch } from "~/lib/server/saferFetch"
import ServerBungieClient from "~/services/bungie/ServerBungieClient"
import { getRaidHubApi } from "~/services/raidhub/common"

const directory = () => ProfileDirectoryFactory.create(prisma)

const cachedProfileByVanity = (vanity: string) =>
    unstable_cache(
        () => directory().findStored({ vanity: vanity.toLowerCase() }),
        ["profile-by-vanity", vanity],
        { revalidate: 600, tags: [ProfileCache.vanityTag(vanity)] }
    )()

const cachedProfileByDestinyMembershipId = (destinyMembershipId: string) =>
    unstable_cache(
        () => directory().findStored({ destinyMembershipId }),
        ["profile-by-destinymembershipid", destinyMembershipId],
        { revalidate: 600, tags: [ProfileCache.idTag(destinyMembershipId)] }
    )()

// A failed lookup must reject inside unstable_cache so it is not cached. By vanity it stays rejected, because
// null means no such player and becomes a 404. By id the app profile is optional, so it degrades to null.
export const getUniqueProfileByVanity = reactRequestDedupe((vanity: string) =>
    cachedProfileByVanity(vanity).then(stored => stored && directory().withEarnedBorder(stored))
)

export const getUniqueProfileByDestinyMembershipId = reactRequestDedupe(
    (destinyMembershipId: string) =>
        cachedProfileByDestinyMembershipId(destinyMembershipId)
            .then(stored => stored && directory().withEarnedBorder(stored))
            .catch(err => {
                console.error(err)
                return null
            })
)

// Get a player's profile from the RaidHub API
const prefetchRaidHubPlayerProfileAuthenticated = reactRequestDedupe(
    (membershipId: string, bearerToken: string) =>
        getRaidHubApi(
            "/player/{membershipId}/profile",
            {
                membershipId: membershipId
            },
            null,
            {
                headers: {
                    "X-API-KEY": process.env.RAIDHUB_API_KEY!,
                    Authorization: `Bearer ${bearerToken}`
                },
                cache: "no-store"
            },
            pageReadFetch
        )
            .then(res => res.response)
            .catch(() => null)
)

const prefetchRaidHubPlayerProfile = reactRequestDedupe((membershipId: string) =>
    getRaidHubApi(
        "/player/{membershipId}/profile",
        {
            membershipId: membershipId
        },
        null,
        {
            cache: "no-store"
        },
        pageReadFetch
    )
        .then(res => res.response)
        .catch(() => null)
)

/** The profile as the viewer may see it: authenticated when they are signed in, public otherwise. */
export const prefetchRaidHubPlayerProfileForViewer = async (
    membershipId: string,
    session: Promise<Session | null>
) => {
    const token = (await session)?.raidHubAccessToken?.value
    return token
        ? prefetchRaidHubPlayerProfileAuthenticated(membershipId, token)
        : prefetchRaidHubPlayerProfile(membershipId)
}

// Get a player's basic info from the RaidHub API (fast)
export const prefetchRaidHubPlayerBasic = reactRequestDedupe(async (membershipId: string) =>
    getRaidHubApi(
        "/player/{membershipId}/basic",
        {
            membershipId: membershipId
        },
        null,
        {
            next: {
                revalidate: 6 * 3600
            }
        },
        pageReadFetch
    )
        .then(res => res.response)
        .catch(() => null)
)

const bungieClient = new ServerBungieClient({
    timeout: 5000
})

/** null means Bungie says there is no such account. Every other failure throws. */
export const prefetchDestinyLinkedProfiles = reactRequestDedupe((membershipId: string) =>
    getLinkedProfiles(bungieClient, {
        membershipType: -1,
        membershipId: membershipId,
        getAllMemberships: true
    })
        .then(res => res.Response)
        .catch((error: unknown) => {
            if (isMissingFromBungie(error)) return null
            throw error
        })
)
