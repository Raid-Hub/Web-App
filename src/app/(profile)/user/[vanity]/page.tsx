import { type Metadata } from "next"
import { notFound } from "next/navigation"
import { ProfileClientWrapper } from "~/components/profile/ProfileClientWrapper"
import { ProfilePage } from "~/components/profile/ProfilePage"
import { generatePlayerMetadata } from "~/lib/profile/metadata"
import {
    getUniqueProfileByVanity,
    prefetchRaidHubPlayerProfile,
    prefetchRaidHubPlayerProfileAuthenticated
} from "~/lib/profile/prefetch"
import { type ProfileProps } from "~/lib/profile/types"
import { getServerSession } from "~/lib/server/auth"
import { bungieProfileIconUrl } from "~/util/destiny"

export const revalidate = 0

type PageProps = {
    params: Promise<{
        vanity: string
    }>
}

/**
 * This page preferably should be accessed at /:vanity through rewrites in next.config.js
 */
export default async function Page(props: PageProps) {
    const params = await props.params
    const appProfile = await getUniqueProfileByVanity(params.vanity)
    if (!appProfile) {
        notFound()
    }

    const [session, publicRaidHubProfile] = await Promise.all([
        getServerSession(),
        prefetchRaidHubPlayerProfile(appProfile.destinyMembershipId)
    ])

    const raidHubProfile = session?.raidHubAccessToken
        ? await prefetchRaidHubPlayerProfileAuthenticated(
              appProfile.destinyMembershipId,
              session.raidHubAccessToken.value
          )
        : publicRaidHubProfile

    const pageProps: ProfileProps = {
        destinyMembershipId: appProfile.destinyMembershipId,
        destinyMembershipType: appProfile.destinyMembershipType,
        ssrAppProfile: appProfile,
        ssrRaidHubProfile: raidHubProfile,
        ready: true
    }

    return (
        <ProfileClientWrapper pageProps={pageProps}>
            <ProfilePage destinyMembershipId={pageProps.destinyMembershipId} />
        </ProfileClientWrapper>
    )
}

export async function generateMetadata(props: PageProps): Promise<Metadata> {
    const params = await props.params
    const profile = await getUniqueProfileByVanity(params.vanity)
    if (!profile) {
        return {}
    }

    const raidhub = await prefetchRaidHubPlayerProfile(profile.destinyMembershipId)

    const username =
        (raidhub?.playerInfo.bungieGlobalDisplayName
            ? `${raidhub.playerInfo.bungieGlobalDisplayName}#${raidhub.playerInfo.bungieGlobalDisplayNameCode}`
            : raidhub?.playerInfo.displayName) ?? null
    const displayName = (profile.user?.name ?? username ?? null)?.split("#")[0] ?? null

    if (!username || !displayName) {
        return {
            robots: {
                follow: true,
                index: false
            }
        }
    }

    const image = profile.user?.image ?? bungieProfileIconUrl(raidhub?.playerInfo.iconPath)

    return generatePlayerMetadata({
        username,
        displayName,
        image,
        destinyMembershipId: profile.destinyMembershipId,
        vanity: profile.vanity
    })
}
