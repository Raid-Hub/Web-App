import { getLinkedProfiles } from "bungie-net-core/endpoints/Destiny2"
import { type Session } from "next-auth"
import { unstable_cache } from "next/cache"
import "server-only"
import { prisma } from "~/lib/server/prisma"
import { ProfileCache } from "~/lib/server/profiles/ProfileCache"
import { ProfileDirectoryFactory } from "~/lib/server/profiles/ProfileDirectoryFactory"
import { BungiePlatformError } from "~/models/BungieAPIError"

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

// A failed lookup must reject inside unstable_cache so it is not cached; it degrades to null outside.
export const getUniqueProfileByVanity = reactRequestDedupe((vanity: string) =>
    cachedProfileByVanity(vanity)
        .then(stored => stored && directory().withEarnedBorder(stored))
        .catch(err => {
            console.error(err)
            return null
        })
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

export const prefetchDestinyLinkedProfiles = reactRequestDedupe((membershipId: string) =>
    getLinkedProfiles(bungieClient, {
        membershipType: -1,
        membershipId: membershipId,
        getAllMemberships: true
    })
        .then(res => res.Response)
        .catch(e => {
            if (e instanceof BungiePlatformError) {
                return null
            }

            if (e instanceof DOMException && e.name === "AbortError") {
                return null
            }

            if (e instanceof Error && (e.name === "AbortError" || e.message.includes("aborted"))) {
                return null
            }

            throw e
        })
)
