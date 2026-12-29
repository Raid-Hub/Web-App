"use client"

import { useQuery, useQueryClient } from "@tanstack/react-query"
import type {
    BungieMembershipType,
    DestinyCharacterActivitiesComponent,
    DestinyProfileTransitoryPartyMember
} from "bungie-net-core/models"
import Image from "next/image"
import { useMemo } from "react"
import Link from "~/components/Link"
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
import { Card } from "~/shad/card"
import { Latest } from "./Latest"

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
        <Latest playerCount={props.partyMembers.length}>
            <Card className="hover:border-line-strong bg-card/65 h-full overflow-hidden transition-colors">
                <div className="relative min-h-[80px]">
                    <Image
                        src={bungiePgcrImageUrl(activity?.pgcrImage)}
                        unoptimized
                        fill
                        priority
                        alt={t("pgcrAlt")}
                        style={{ objectFit: "cover" }}
                    />
                </div>
                <div className="flex flex-col items-start justify-center gap-1 p-4">
                    <Link
                        target="_blank"
                        href={`https://guardian.report?${new URLSearchParams({
                            view: "LOADOUT",
                            guardians: props.partyMembers.map(pm => pm.membershipId).join(","),
                            referrer: "raidhub"
                        }).toString()}`}>
                        <h4 className="text-subtle my-1 text-base font-light tracking-[0.25cap] uppercase">
                            <div className="flex items-center justify-center gap-4">
                                {t("inGame")}
                                <svg width={8} height={8}>
                                    <circle r={3} className="fill-status-error" cx="50%" cy="50%" />
                                </svg>
                                {formatElapsedTime(elapsedTime)}
                            </div>
                        </h4>
                    </Link>
                    {activityName}
                    <div className="mt-6 grid min-w-full grid-cols-[repeat(auto-fill,minmax(min(250px,100%),1fr))] gap-6 max-md:grid-cols-[repeat(auto-fill,minmax(min(200px,100%),1fr))]">
                        {props.partyMembers.map(pm => (
                            <PartyMember
                                key={pm.membershipId}
                                partyMember={pm}
                                resolvedPlayer={resolvedById.get(pm.membershipId)}
                            />
                        ))}
                    </div>
                </div>
            </Card>
        </Latest>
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
        <div className="relative">
            <Link href={`/profile/${partyMember.membershipId}`} style={{ color: "unset" }}>
                <div className="flex items-center justify-start gap-4">
                    <Image src={iconSrc} unoptimized width={32} height={32} alt={displayName} />
                    <span>{displayName}</span>
                </div>
            </Link>
        </div>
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
