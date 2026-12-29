import { type Metadata } from "next"
import { notFound } from "next/navigation"
import { ProfileClientWrapper } from "~/components/profile/ProfileClientWrapper"
import { ProfilePage } from "~/components/profile/ProfilePage"
import { bungieProfileIconUrl } from "~/lib/destiny"
import { isValidDestinyMembershipId } from "~/lib/destiny/routeParams"
import { generatePlayerMetadata } from "~/lib/profile/metadata"
import {
    getUniqueProfileByDestinyMembershipId,
    prefetchRaidHubPlayerBasic,
    prefetchRaidHubPlayerProfile,
    prefetchRaidHubPlayerProfileAuthenticated
} from "~/lib/profile/prefetch"
import { resolveProfile } from "~/lib/profile/resolveProfile"
import { type ProfileProps } from "~/lib/profile/types"
import { getServerSession } from "~/lib/server/auth"

export const revalidate = 0

type PageProps = {
    params: Promise<{
        destinyMembershipId: string
    }>
}

export default async function Page(props: PageProps) {
    const params = await props.params
    const { membershipType, basic } = await resolveProfile(params.destinyMembershipId)

    if (!basic) {
        const pageProps: ProfileProps = {
            destinyMembershipId: params.destinyMembershipId,
            destinyMembershipType: membershipType,
            ssrRaidHubBasic: null,
            ssrAppProfile: null,
            ready: true
        }

        return (
            <ProfileClientWrapper pageProps={pageProps}>
                <ProfilePage destinyMembershipId={pageProps.destinyMembershipId} />
            </ProfileClientWrapper>
        )
    }

    // Find the app profile by id if it exists
    const [appProfile, session, publicRaidHubProfile] = await Promise.all([
        getUniqueProfileByDestinyMembershipId(params.destinyMembershipId),
        getServerSession(),
        prefetchRaidHubPlayerProfile(params.destinyMembershipId)
    ])

    const raidHubProfile = session?.raidHubAccessToken
        ? await prefetchRaidHubPlayerProfileAuthenticated(
              params.destinyMembershipId,
              session.raidHubAccessToken.value
          )
        : publicRaidHubProfile

    const pageProps: ProfileProps = {
        ...params,
        destinyMembershipType: membershipType,
        ssrRaidHubBasic: basic,
        ssrRaidHubProfile: raidHubProfile,
        ssrAppProfile: appProfile,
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
    if (!isValidDestinyMembershipId(params.destinyMembershipId)) {
        notFound()
    }

    const [profile, basic] = await Promise.all([
        getUniqueProfileByDestinyMembershipId(params.destinyMembershipId),
        prefetchRaidHubPlayerBasic(params.destinyMembershipId)
    ])

    const username = basic?.bungieGlobalDisplayName
        ? `${basic.bungieGlobalDisplayName}#${basic.bungieGlobalDisplayNameCode}`
        : (basic?.displayName ?? null)
    const displayName = username?.split("#")[0] ?? null

    if (!username || !displayName) {
        return {
            robots: {
                follow: true,
                index: false
            }
        }
    }

    const image = profile?.user?.image ?? bungieProfileIconUrl(basic?.iconPath)

    return generatePlayerMetadata({
        displayName,
        username,
        image,
        destinyMembershipId: params.destinyMembershipId,
        vanity: profile?.vanity ?? null
    })
}
