"use client"

import { useQuery, useQueryClient } from "@tanstack/react-query"
import type {
    BungieMembershipType,
    DestinyCharacterActivitiesComponent,
    DestinyProfileTransitoryPartyMember
} from "bungie-net-core/models"
import Image from "next/image"
import Link from "next/link"
import { useMemo } from "react"
import { usePageProps } from "~/components/PageWrapper"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { useActivityDefinition, useActivityModeDefinition, useItemDefinition } from "~/hooks/dexie"
import { useTimer } from "~/hooks/util/useTimer"
import { bungieEmblemUrl, bungiePgcrImageUrl, bungieProfileIconUrl } from "~/lib/destiny"
import { getBungieDisplayName } from "~/lib/destiny/getBungieDisplayName"
import type { ProfileProps } from "~/lib/profile/types"
import { sentryOptionalQueryMeta } from "~/lib/sentry/react-query"
import profileActivity from "~/messages/en/profile-activity.json"
import { useProfileLiveData, useProfileTransitory } from "~/services/bungie/hooks"
import {
    fetchRaidHubPlayersBasic,
    playersBasicByMembershipId
} from "~/services/raidhub/fetchPlayersBasic"
import { type RaidHubPlayerInfo } from "~/services/raidhub/types"
import { ActivityStrip } from "./ActivityStrip"

const commonTransitoryQuerySettings = {
    refetchInterval: 45000,
    refetchOnReconnect: true,
    refetchOnWindowFocus: true
}

const defaultCharacterActivity: DestinyCharacterActivitiesComponent = {
    currentActivityHash: 0,
    currentActivityModeHash: 0,
    lastCompletedStoryHash: 0,
    dateActivityStarted: "1970-01-01T00:00:00Z",
    currentActivityModeHashes: [],
    currentActivityModeTypes: [],
    availableActivities: []
}

export const CurrentActivity = () => {
    const { destinyMembershipId, destinyMembershipType } = usePageProps<ProfileProps>()

    const { data: profileTransitoryData } = useProfileTransitory(
        { destinyMembershipId, membershipType: destinyMembershipType },
        {
            select: data => data?.profileTransitoryData.data,
            suspense: true,
            ...commonTransitoryQuerySettings
        }
    )

    if (!profileTransitoryData?.currentActivity?.startTime) {
        return null
    }

    return (
        <CurrentActivityLive
            destinyMembershipId={destinyMembershipId}
            destinyMembershipType={destinyMembershipType}
            startTime={new Date(profileTransitoryData.currentActivity.startTime)}
            partyMembers={profileTransitoryData.partyMembers}
        />
    )
}

const CurrentActivityLive = (props: {
    destinyMembershipId: string
    destinyMembershipType: BungieMembershipType
    startTime: Date
    partyMembers: DestinyProfileTransitoryPartyMember[]
}) => {
    const { data: characterActivity } = useProfileLiveData(
        {
            destinyMembershipId: props.destinyMembershipId,
            membershipType: props.destinyMembershipType
        },
        {
            suspense: true,
            select: data =>
                Object.values(data.characterActivities.data ?? {}).sort((a, b) =>
                    new Date(b.dateActivityStarted) < new Date(a.dateActivityStarted) ? -1 : 1
                )[0] ?? defaultCharacterActivity,
            ...commonTransitoryQuerySettings
        }
    )

    if (!characterActivity) {
        return null
    }

    return (
        <CurrentActivityCard
            characterActivity={characterActivity}
            startTime={props.startTime}
            partyMembers={props.partyMembers}
        />
    )
}

const CurrentActivityCard = (props: {
    characterActivity: DestinyCharacterActivitiesComponent
    startTime: Date
    partyMembers: DestinyProfileTransitoryPartyMember[]
}) => {
    const { t } = useTranslations("profile-activity", profileActivity)
    const elapsedTime = useTimer({
        since: props.startTime
    })
    const activity = useActivityDefinition(props.characterActivity.currentActivityHash)
    const activityMode = useActivityModeDefinition(props.characterActivity.currentActivityModeHash)

    const activityName = useMemo(() => {
        const activityName = activity?.displayProperties.name
        const activityModeName = activityMode?.displayProperties.name
        if (activity?.hash === 82913930) {
            return "Orbit"
        } else if (activityName && activityModeName) {
            return activityModeName + ": " + activityName
        } else if (activityName) {
            return activityName
        } else {
            return null
        }
    }, [activity, activityMode])

    const partyMemberIds = useMemo(
        () => props.partyMembers.map(pm => pm.membershipId),
        [props.partyMembers]
    )
    const sortedPartyMemberIds = useMemo(
        () => [...partyMemberIds].sort((a, b) => a.localeCompare(b)),
        [partyMemberIds]
    )

    const queryClient = useQueryClient()
    const { data: resolvedById = new Map<string, RaidHubPlayerInfo>() } = useQuery({
        queryKey: ["raidhub", "player", "basic", "fireteam", sortedPartyMemberIds] as const,
        queryFn: async () => {
            const players = await fetchRaidHubPlayersBasic(sortedPartyMemberIds)

            players.forEach(player => {
                queryClient.setQueryData(
                    ["raidhub", "player", "basic", player.membershipId],
                    player
                )
            })

            return playersBasicByMembershipId(players)
        },
        enabled: sortedPartyMemberIds.length > 0,
        staleTime: 1000 * 60 * 60,
        meta: sentryOptionalQueryMeta
    })

    return (
        <ActivityStrip
            image={
                <Image
                    src={bungiePgcrImageUrl(activity?.pgcrImage)}
                    unoptimized
                    fill
                    priority
                    alt={t("pgcrAlt")}
                    className="object-cover"
                />
            }
            duration={formatElapsedTime(elapsedTime)}
            label={
                <Link
                    target="_blank"
                    className="hover:text-foreground flex items-center gap-2"
                    href={`https://guardian.report?${new URLSearchParams({
                        view: "LOADOUT",
                        guardians: props.partyMembers.map(pm => pm.membershipId).join(","),
                        referrer: "raidhub"
                    }).toString()}`}>
                    <span aria-hidden className="bg-status-error size-1.5 rotate-45" />
                    {t("inGame")}
                </Link>
            }
            title={<h3 className="min-w-0 text-lg font-bold">{activityName}</h3>}>
            <div className="flex min-w-0 flex-wrap gap-x-4 gap-y-2 lg:max-w-[60%] lg:justify-end">
                {props.partyMembers.map(pm => (
                    <PartyMember
                        key={pm.membershipId}
                        partyMember={pm}
                        resolvedPlayer={resolvedById.get(pm.membershipId)}
                    />
                ))}
            </div>
        </ActivityStrip>
    )
}

const PartyMember = ({
    partyMember,
    resolvedPlayer
}: {
    partyMember: DestinyProfileTransitoryPartyMember
    resolvedPlayer?: RaidHubPlayerInfo
}) => {
    const emblem = useItemDefinition(partyMember.emblemHash)
    const displayName = resolvedPlayer
        ? getBungieDisplayName(resolvedPlayer)
        : partyMember.displayName?.trim() || partyMember.membershipId
    const iconSrc = resolvedPlayer
        ? bungieProfileIconUrl(resolvedPlayer.iconPath)
        : bungieEmblemUrl(emblem)

    return (
        <Link
            href={`/profile/${partyMember.membershipId}`}
            className="flex items-center gap-2 text-sm">
            <Image src={iconSrc} unoptimized width={24} height={24} alt="" />
            {displayName}
        </Link>
    )
}

function formatElapsedTime(ms: number) {
    const hours = String(Math.floor(ms / 3600_000))
    const minutes = String(Math.floor((ms % 3600_000) / 60_000))
    const remainingSeconds = String(Math.floor((ms / 1000) % 60))

    const formattedTime = `${hours.padStart(2, "0")}:${minutes.padStart(
        2,
        "0"
    )}:${remainingSeconds.padStart(2, "0")}`

    return formattedTime
}
