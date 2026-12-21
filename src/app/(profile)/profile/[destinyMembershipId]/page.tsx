import { type Metadata } from "next"
import { RedirectType, notFound, permanentRedirect } from "next/navigation"
import { ProfileClientWrapper } from "~/components/profile/ProfileClientWrapper"
import { ProfilePage } from "~/components/profile/ProfilePage"
import { generatePlayerMetadata } from "~/lib/profile/metadata"
import {
    getUniqueProfileByDestinyMembershipId,
    prefetchDestinyLinkedProfiles,
    prefetchRaidHubPlayerBasic,
    prefetchRaidHubPlayerProfile,
    prefetchRaidHubPlayerProfileAuthenticated
} from "~/lib/profile/prefetch"
import { type ProfileProps } from "~/lib/profile/types"
import { getServerSession } from "~/lib/server/auth"
import { bungieProfileIconUrl } from "~/util/destiny"
import { isValidDestinyMembershipId } from "~/util/destiny/routeParams"

export const revalidate = 0

type PageProps = {
    params: Promise<{
        destinyMembershipId: string
    }>
}

function isBenignLinkedProfilesError(err: unknown): boolean {
    if (err instanceof DOMException && err.name === "AbortError") {
        return true
    }

    if (err instanceof Error) {
        return (
            err.name === "AbortError" ||
            err.message.includes("aborted") ||
            err.message.includes("Operation failed after")
        )
    }

    return false
}

export default async function Page(props: PageProps) {
    const params = await props.params
    if (!isValidDestinyMembershipId(params.destinyMembershipId)) {
        notFound()
    }

    // Find the app profile by id if it exists
    const [appProfile, basicProfile, session, publicRaidHubProfile] = await Promise.all([
        getUniqueProfileByDestinyMembershipId(params.destinyMembershipId),
        prefetchRaidHubPlayerBasic(params.destinyMembershipId),
        getServerSession(),
        prefetchRaidHubPlayerProfile(params.destinyMembershipId)
    ])

    if (!basicProfile?.membershipType) {
        // If the profile doesn't exist in the raidhub DB, we can assume
        // that its a dead account

        const linkedProfilesResponse = await prefetchDestinyLinkedProfiles(
            params.destinyMembershipId
        ).catch(err => {
            if (isBenignLinkedProfilesError(err)) {
                return null
            }

            throw err
        })
        const applicableMemberships = linkedProfilesResponse?.profiles.filter(
            m => m.applicableMembershipTypes.length > 0
        )

        const primaryDestinyMembership = applicableMemberships?.sort(
            (a, b) => new Date(b.dateLastPlayed).getTime() - new Date(a.dateLastPlayed).getTime()
        )[0]

        if (!primaryDestinyMembership || !linkedProfilesResponse) {
            // If we don't have a primary membership, we can assume the account is dead
            return notFound()
        } else if (primaryDestinyMembership.membershipId !== params.destinyMembershipId) {
            // First, try to redirect to another valid linked profile
            permanentRedirect(
                `/profile/${primaryDestinyMembership.membershipId}`,
                RedirectType.replace
            )
        } else {
            const pageProps: ProfileProps = {
                destinyMembershipId: params.destinyMembershipId,
                destinyMembershipType: primaryDestinyMembership.membershipType,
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
    }

    const raidHubProfile = session?.raidHubAccessToken
        ? await prefetchRaidHubPlayerProfileAuthenticated(
              params.destinyMembershipId,
              session.raidHubAccessToken.value
          )
        : publicRaidHubProfile

    const pageProps: ProfileProps = {
        ...params,
        destinyMembershipType: basicProfile?.membershipType ?? 0,
        ssrRaidHubBasic: basicProfile,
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
