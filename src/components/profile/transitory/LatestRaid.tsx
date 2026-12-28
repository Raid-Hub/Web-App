"use client"

import Link from "next/link"
import { useMemo } from "react"
import { CloudflareActivitySplash } from "~/components/CloudflareImage"
import { usePageProps } from "~/components/PageWrapper"
import Checkmark from "~/components/icons/Checkmark"
import Xmark from "~/components/icons/Xmark"
import { useLocale } from "~/components/providers/LocaleManager"
import { useRaidHubManifest } from "~/components/providers/RaidHubManifestManager"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { useActivityDisplayParts } from "~/hooks/useActivityDisplayParts"
import { useRaidNames } from "~/hooks/useRaidNames"
import { getBungieDisplayName } from "~/lib/destiny/getBungieDisplayName"
import { toCustomDateString } from "~/lib/presentation/dates"
import { secondsToHMS } from "~/lib/presentation/formatting"
import type { ProfileProps } from "~/lib/profile/types"
import { cn } from "~/lib/tw"
import profileActivity from "~/messages/en/profile-activity.json"
import { useRaidHubActivtiesFirstPage, useRaidHubInstance } from "~/services/raidhub/hooks"
import { Badge } from "~/shad/badge"
import { ActivityStrip } from "./ActivityStrip"

export const LatestRaid = () => {
    const { destinyMembershipId } = usePageProps<ProfileProps>()
    const { data: rawRecentActivity } = useRaidHubActivtiesFirstPage(destinyMembershipId, {
        select: res =>
            res.activities.find(a => a.playerCount < 50) ?? res.activities.find(() => true),
        suspense: true
    })

    if (!rawRecentActivity) {
        return null
    }

    return (
        <LatestRaidCard
            destinyMembershipId={destinyMembershipId}
            instanceId={rawRecentActivity.instanceId}
        />
    )
}

const LatestRaidCard = ({
    destinyMembershipId,
    instanceId
}: {
    destinyMembershipId: string
    instanceId: string
}) => {
    const { locale } = useLocale()
    const { t } = useTranslations("profile-activity", profileActivity)
    const raidNames = useRaidNames()
    const { pantheonVersions } = useRaidHubManifest()
    const { data: latestActivity } = useRaidHubInstance(instanceId, {
        suspense: true
    })

    const { playersToDisplay, hiddenPlayers } = useMemo(() => {
        if (!latestActivity) return { playersToDisplay: null, hiddenPlayers: 0 }
        if (latestActivity.playerCount <= 12) {
            return { playersToDisplay: latestActivity.players, hiddenPlayers: 0 }
        } else {
            return {
                playersToDisplay: latestActivity.players.slice(0, 6),
                hiddenPlayers: latestActivity.playerCount - 6
            }
        }
    }, [latestActivity])

    const display = useActivityDisplayParts(
        latestActivity ?? {
            activityId: 0,
            versionId: 0,
            playerCount: 0,
            fresh: null,
            flawless: null,
            isContest: false,
            completed: false
        },
        {
            includeFresh: false,
            pantheonTitleStyle: "boss"
        }
    )

    if (!latestActivity) {
        return null
    }

    const isPantheon = pantheonVersions.includes(latestActivity.versionId)
    const activityName = raidNames.localize(latestActivity.metadata.activityName)
    const profilePlayer = latestActivity.players.find(
        p => p.playerInfo.membershipId === destinyMembershipId
    )
    const profileCompleted = profilePlayer?.completed ?? false

    return (
        <Link
            href={`/pgcr/${latestActivity.instanceId}`}
            className="select-frame block rounded-lg text-inherit">
            <ActivityStrip
                image={
                    <CloudflareActivitySplash
                        activityId={latestActivity.activityId}
                        versionId={latestActivity.versionId}
                        fill
                        priority
                        sizes="(min-width: 768px) 256px, 100vw"
                        alt={t("raidAlt")}
                    />
                }
                duration={secondsToHMS(latestActivity.duration, false)}
                label={
                    <time dateTime={latestActivity.dateCompleted} suppressHydrationWarning>
                        {toCustomDateString(new Date(latestActivity.dateCompleted), locale)}
                    </time>
                }
                title={
                    <>
                        <span
                            role="img"
                            className="shrink-0"
                            aria-label={profileCompleted ? t("cleared") : t("notCleared")}>
                            {profileCompleted ? <Checkmark sx={18} /> : <Xmark sx={18} />}
                        </span>
                        <h3 className="min-w-0 text-lg font-bold">
                            {isPantheon && (
                                <span className="text-muted-foreground block text-sm font-normal">
                                    {activityName}
                                </span>
                            )}
                            {display?.title ?? activityName}
                        </h3>
                        {display?.versionLabel && (
                            <Badge variant="outline">{display.versionLabel}</Badge>
                        )}
                    </>
                }>
                <ul className="flex min-w-0 flex-wrap gap-1 lg:max-w-[60%] lg:justify-end">
                    {playersToDisplay?.map(player => (
                        <li
                            key={player.playerInfo.membershipId}
                            className={cn(
                                "border-line bg-muted/20 text-muted-foreground flex max-w-48 items-center gap-1 rounded-sm border py-0.5 pr-1.5 pl-1 text-sm",
                                !player.completed && "opacity-70"
                            )}>
                            <span aria-hidden className="shrink-0">
                                {player.completed ? <Checkmark sx={14} /> : <Xmark sx={14} />}
                            </span>
                            <span className="truncate">
                                {getBungieDisplayName(player.playerInfo)}
                            </span>
                        </li>
                    ))}
                    {!!hiddenPlayers && (
                        <li className="text-muted-foreground self-center text-sm tabular-nums">
                            +{hiddenPlayers}
                        </li>
                    )}
                </ul>
            </ActivityStrip>
        </Link>
    )
}
