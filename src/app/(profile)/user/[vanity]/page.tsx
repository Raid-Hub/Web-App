import { type Metadata } from "next"
import { notFound } from "next/navigation"
import { ProfileClientWrapper } from "~/components/profile/ProfileClientWrapper"
import { ProfilePage } from "~/components/profile/ProfilePage"
import { bungieProfileIconUrl } from "~/lib/destiny"
import { generatePlayerMetadata } from "~/lib/profile/metadata"
import {
    getUniqueProfileByVanity,
    prefetchRaidHubPlayerBasic,
    prefetchRaidHubPlayerProfileForViewer
} from "~/lib/profile/prefetch"
import { type ProfileProps } from "~/lib/profile/types"
import { getServerSession } from "~/lib/server/auth"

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

    const raidHubProfile = await prefetchRaidHubPlayerProfileForViewer(
        appProfile.destinyMembershipId,
        getServerSession()
    )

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

    const basic = await prefetchRaidHubPlayerBasic(profile.destinyMembershipId)

    const username = basic?.bungieGlobalDisplayName
        ? `${basic.bungieGlobalDisplayName}#${basic.bungieGlobalDisplayNameCode}`
        : (basic?.displayName ?? null)
    const displayName = (profile.user?.name ?? username ?? null)?.split("#")[0] ?? null

    if (!username || !displayName) {
        return {
            robots: {
                follow: true,
                index: false
            }
        }
    }

    const image = profile.user?.image ?? bungieProfileIconUrl(basic?.iconPath)

    return generatePlayerMetadata({
        username,
        displayName,
        image,
        destinyMembershipId: profile.destinyMembershipId,
        vanity: profile.vanity
    })
}
