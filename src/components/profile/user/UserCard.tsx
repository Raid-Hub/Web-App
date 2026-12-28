"use client"

import { type UserInfoCard } from "bungie-net-core/models"
import { CarTaxiFront, Lock, LockOpen } from "lucide-react"
import dynamic from "next/dynamic"
import Image from "next/image"
import Link from "next/link"
import { useMemo, type CSSProperties } from "react"
import { usePageProps } from "~/components/PageWrapper"
import { VisitedVisualRecorder } from "~/components/navigation/VisitedVisualRecorder"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { useSession } from "~/hooks/app/useSession"
import { useItemDefinition } from "~/hooks/dexie"
import { bungieBannerEmblemUrl, bungieEmblemUrl, bungieProfileIconUrl } from "~/lib/destiny"
import { fixClanName } from "~/lib/destiny/fixClanName"
import { getBungieDisplayName } from "~/lib/destiny/getBungieDisplayName"
import { decodeHtmlEntities } from "~/lib/presentation/formatting"
import { ProfileBorders } from "~/lib/profile/ProfileBorders"
import { ProfileEmblem } from "~/lib/profile/ProfileEmblem"
import type { ProfileProps } from "~/lib/profile/types"
import { trpc } from "~/lib/trpc"
import profileHeader from "~/messages/en/profile-header.json"
import { useClansForMember, useLinkedProfiles, useProfile } from "~/services/bungie/hooks"
import { useRaidHubPlayer, useRaidHubResolvePlayer } from "~/services/raidhub/hooks"
import { type RaidHubPlayerInfo } from "~/services/raidhub/types"
import { Avatar, AvatarImage } from "~/shad/avatar"
import { Badge } from "~/shad/badge"
import { Card, CardHeader } from "~/shad/card"
import { PageHeader } from "~/shad/page-header"
import { ProfileBadge } from "./ProfileBadge"
import { ProfileBorderFrame } from "./ProfileBorderFrame"
import { ProfileLinks } from "./ProfileLinks"
import { UserRanks } from "./UserRanks"

const ProfileAdminMenu = dynamic(
    () => import("./ProfileAdminMenu").then(mod => mod.ProfileAdminMenu),
    { ssr: false }
)

export function UserCard() {
    const props = usePageProps<ProfileProps>()
    const { t } = useTranslations("profile-header", profileHeader)

    const destinyProfileQuery = useProfile(
        {
            destinyMembershipId: props.destinyMembershipId,
            membershipType: props.destinyMembershipType
        },
        {
            staleTime: 1000 * 60 * 2
        }
    )

    const linkedProfilesQuery = useLinkedProfiles({
        membershipId: props.destinyMembershipId
    })

    const bungieProfileQuery = {
        data: linkedProfilesQuery.data?.bnetMembership
    }

    const clanMembershipType = useMemo(() => {
        const match = linkedProfilesQuery.data?.profiles.find(
            profile => profile.membershipId === props.destinyMembershipId
        )

        return match?.membershipType ?? props.destinyMembershipType
    }, [linkedProfilesQuery.data, props.destinyMembershipId, props.destinyMembershipType])

    const { data: raidHubUser } = trpc.profile.getUnique.useQuery(
        {
            destinyMembershipId: props.destinyMembershipId
        },
        {
            select: data => data?.user,
            // Required to prevent the query from running before the page is ready
            enabled: props.ready
        }
    )

    const { data: preferredEmblemHash } = trpc.profile.getUnique.useQuery(
        { destinyMembershipId: props.destinyMembershipId },
        { select: data => data?.preferredEmblemHash ?? null, enabled: props.ready }
    )

    const { data: profileBorderId } = trpc.profile.getUnique.useQuery(
        { destinyMembershipId: props.destinyMembershipId },
        { select: data => data?.profileBorder ?? null, enabled: props.ready }
    )

    const { data: playerData, isError, error } = useRaidHubPlayer(props.destinyMembershipId)
    const { data: resolvedPlayer } = useRaidHubResolvePlayer(props.destinyMembershipId, {
        // We can use this data if cached, or fetch it if the player is private
        enabled: isError && error.errorCode === "PlayerPrivateProfileError"
    })

    const equippedCharacter = destinyProfileQuery?.data?.characters?.data
        ? Object.values(destinyProfileQuery.data.characters.data)[0]
        : undefined

    const { bannerHash: emblemHash, iconPath: emblemIconPath } = ProfileEmblem.resolve({
        preferredHash: preferredEmblemHash,
        equippedHash: equippedCharacter?.emblemHash,
        equippedIconPath: equippedCharacter?.emblemPath,
        fallbackIconPath: playerData?.playerInfo.iconPath ?? resolvedPlayer?.iconPath
    })

    const emblemDefinition = useItemDefinition(emblemHash ?? -1)
    const emblemBannerUrl = bungieBannerEmblemUrl(emblemDefinition)

    const userInfo:
        | RaidHubPlayerInfo
        | UserInfoCard
        | {
              membershipId: string
          } = playerData?.playerInfo ??
        resolvedPlayer ??
        destinyProfileQuery?.data?.profile.data?.userInfo ??
        bungieProfileQuery.data ?? {
            membershipId: props.destinyMembershipId
        }

    const icon =
        // eslint-disable-next-line @typescript-eslint/prefer-nullish-coalescing
        raidHubUser?.image || bungieProfileIconUrl(emblemIconPath)

    const { data: clan } = useClansForMember(
        { membershipId: props.destinyMembershipId, membershipType: clanMembershipType },
        {
            staleTime: 10 * 60000,
            select: res => (res.results.length > 0 ? res.results[0].group : null)
        }
    )

    const clanTitle = useMemo(
        () =>
            clan
                ? decodeHtmlEntities(fixClanName(clan.name) + ` [${clan.clanInfo.clanCallsign}]`)
                : null,
        [clan]
    )
    const badges = raidHubUser?.badges.slice(0, 6) ?? []
    const isPrivate = "isPrivate" in userInfo && userInfo.isPrivate

    const [displayName, displayNameCode] = getBungieDisplayName(userInfo).split("#")

    const { data: session } = useSession()
    const PrivacyLockIcon =
        session?.user.role === "ADMIN" ||
        session?.user.profiles.some(p => p.destinyMembershipId === props.destinyMembershipId)
            ? LockOpen
            : Lock

    return (
        <Card className="w-full gap-0">
            <VisitedVisualRecorder visual={icon ? { type: "icon", url: icon } : null} />
            <CardHeader
                className="relative aspect-[474/96] overflow-hidden bg-(image:--emblem-nameplate) bg-cover bg-center p-0 md:aspect-auto md:h-30 md:bg-(image:--emblem-banner) md:bg-auto"
                style={
                    {
                        "--emblem-nameplate": `url(${bungieEmblemUrl(emblemDefinition)})`,
                        "--emblem-banner": `url(${emblemBannerUrl})`
                    } as CSSProperties
                }>
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/10 to-black/45" />
                {session?.user.role === "ADMIN" && (
                    <ProfileAdminMenu
                        destinyMembershipId={props.destinyMembershipId}
                        className="absolute top-2 right-2 z-30 max-md:right-auto max-md:left-2"
                    />
                )}
                {emblemDefinition?.secondaryOverlay && (
                    <Image
                        src={bungieProfileIconUrl(emblemDefinition.secondaryOverlay)}
                        alt=""
                        aria-hidden
                        width={96}
                        height={96}
                        unoptimized
                        className="pointer-events-none absolute top-1/2 right-7 size-22 -translate-y-1/2 object-contain drop-shadow-lg max-md:hidden"
                    />
                )}
                {!!badges.length && (
                    <div className="absolute top-1/2 right-2 z-20 flex -translate-y-1/2 items-center gap-2 rounded-md bg-black/25 px-2 py-1 md:hidden">
                        {badges.map(badge => (
                            <ProfileBadge key={badge.id} {...badge} size={24} />
                        ))}
                    </div>
                )}
            </CardHeader>

            <div className="flex w-full flex-col gap-4 p-4">
                <div className="flex gap-4">
                    <ProfileBorderFrame
                        border={ProfileBorders.find(profileBorderId ?? null)}
                        className="z-10 size-20 md:-mt-12 md:size-28">
                        <Avatar className="border-line size-full border">
                            <AvatarImage src={icon} alt={t("avatarAlt")} className="object-cover" />
                        </Avatar>
                    </ProfileBorderFrame>
                    <PageHeader
                        className="mb-0 min-w-0 flex-1 items-start max-md:gap-1"
                        description={
                            clan && (
                                <Link
                                    href={`/clan/${clan.groupId}`}
                                    className="hover:text-foreground">
                                    {clanTitle}
                                </Link>
                            )
                        }
                        title={
                            <span className="flex items-center gap-2 max-md:text-xl">
                                {isPrivate && (
                                    <span
                                        title={t("privateTitle")}
                                        aria-label={t("privateLabel")}
                                        className="inline-flex">
                                        <PrivacyLockIcon className="text-raidhub size-5" />
                                    </span>
                                )}
                                <span className="min-w-0 break-words">
                                    {displayName}
                                    {displayNameCode && (
                                        <span className="text-subtle font-normal whitespace-nowrap">
                                            #{displayNameCode}
                                        </span>
                                    )}
                                </span>
                                {playerData?.isTaxi && (
                                    <Badge variant="yellow" className="tracking-wider uppercase">
                                        <CarTaxiFront />
                                        {t("taxi")}
                                    </Badge>
                                )}
                                {!!badges.length && (
                                    <span className="ml-1 flex items-center gap-1.5 max-md:hidden">
                                        {badges.map(badge => (
                                            <ProfileBadge key={badge.id} {...badge} size={28} />
                                        ))}
                                    </span>
                                )}
                            </span>
                        }
                        actions={<ProfileLinks className="max-md:-ml-1" />}
                    />
                </div>

                <UserRanks />
            </div>
        </Card>
    )
}
