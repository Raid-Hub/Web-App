"use client"

import { Clock } from "lucide-react"
import { useMemo } from "react"
import { CloudflareActivitySplash } from "~/components/CloudflareImage"
import Link from "~/components/Link"
import { usePageProps } from "~/components/PageWrapper"
import Checkmark from "~/components/icons/Checkmark"
import Xmark from "~/components/icons/Xmark"
import { useLocale } from "~/components/providers/LocaleManager"
import { useRaidHubManifest } from "~/components/providers/RaidHubManifestManager"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { useActivityDisplayParts } from "~/hooks/useActivityDisplayParts"
import { useRaidNames } from "~/hooks/useRaidNames"
import { getBungieDisplayName } from "~/lib/destiny/getBungieDisplayName"
import { formattedTimeSince } from "~/lib/presentation/dates"
import { secondsToHMS } from "~/lib/presentation/formatting"
import type { ProfileProps } from "~/lib/profile/types"
import { cn } from "~/lib/tw"
import profileActivity from "~/messages/en/profile-activity.json"
import { useRaidHubActivtiesFirstPage, useRaidHubInstance } from "~/services/raidhub/hooks"
import { Badge } from "~/shad/badge"
import { Card, CardContent } from "~/shad/card"
import { Latest } from "./Latest"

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
            completed: false,
            skullHashes: []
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
        <Latest playerCount={latestActivity.playerCount}>
            <Link href={`/pgcr/${latestActivity.instanceId}`} className="block h-full text-inherit">
                <Card className="hover:border-line-strong bg-card/65 h-full flex-col gap-0 overflow-hidden py-0 transition-colors">
                    <div className="relative h-24 shrink-0 overflow-hidden sm:h-28">
                        <CloudflareActivitySplash
                            activityId={latestActivity.activityId}
                            versionId={latestActivity.versionId}
                            fill
                            priority
                            sizes="(min-width: 1024px) 800px, 100vw"
                            alt={t("raidAlt")}
                            className="object-cover object-[center_30%] brightness-[0.8]"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/45 to-black/15 backdrop-blur-[2px]" />

                        <div className="absolute top-2.5 right-3 left-3 z-10 flex items-start justify-between gap-2">
                            <span className="text-sm font-medium tracking-wide text-white/60 uppercase tabular-nums">
                                {formattedTimeSince(new Date(latestActivity.dateCompleted), locale)}
                            </span>
                            <div
                                className={cn(
                                    "shrink-0",
                                    profileCompleted ? "text-status-success" : "text-status-error"
                                )}
                                aria-label={profileCompleted ? t("cleared") : t("notCleared")}>
                                {profileCompleted ? <Checkmark sx={18} /> : <Xmark sx={18} />}
                            </div>
                        </div>

                        <div className="absolute right-3 bottom-2.5 left-3 z-10 min-w-0">
                            {isPantheon && (
                                <span className="mb-0.5 block truncate text-sm tracking-wide text-white/60 [text-shadow:2px_2px_3px_rgb(0_0_0/0.6)]">
                                    {activityName}
                                </span>
                            )}
                            <div className="flex min-w-0 flex-wrap items-center gap-2">
                                <h3 className="truncate text-lg font-bold text-white/95 [text-shadow:2px_2px_3px_rgb(0_0_0/0.6)] sm:text-xl">
                                    {display?.title ?? activityName}
                                </h3>
                                {display?.versionLabel && (
                                    <Badge
                                        variant="outline"
                                        className="border-line h-7 shrink-0 bg-black/40 px-2 py-0 text-sm font-medium text-white/90 sm:text-base">
                                        {display.versionLabel}
                                    </Badge>
                                )}
                            </div>
                        </div>
                    </div>

                    <CardContent className="px-3 py-2.5">
                        <div className="text-muted-foreground flex items-center gap-1.5 text-base sm:text-lg">
                            <Clock className="size-4 shrink-0" aria-hidden />
                            <span className="tabular-nums">
                                {secondsToHMS(latestActivity.duration, false)}
                            </span>
                        </div>

                        {playersToDisplay && playersToDisplay.length > 0 && (
                            <div className="mt-2 flex min-w-0 flex-wrap gap-1">
                                {playersToDisplay.map(player => (
                                    <span
                                        key={player.playerInfo.membershipId}
                                        className={cn(
                                            "border-line bg-muted/20 inline-flex max-w-full min-w-0 items-center gap-1 border py-0.5 pr-1.5 pl-1 text-base",
                                            !player.completed && "opacity-70"
                                        )}>
                                        <span
                                            className={cn(
                                                "flex size-4 shrink-0 items-center justify-center",
                                                player.completed
                                                    ? "text-status-success"
                                                    : "text-status-error"
                                            )}
                                            aria-hidden>
                                            {player.completed ? (
                                                <Checkmark sx={14} />
                                            ) : (
                                                <Xmark sx={14} />
                                            )}
                                        </span>
                                        <span className="text-muted-foreground max-w-[9rem] min-w-0 truncate font-normal sm:max-w-[11rem]">
                                            {getBungieDisplayName(player.playerInfo)}
                                        </span>
                                    </span>
                                ))}
                                {!!hiddenPlayers && (
                                    <span className="text-muted-foreground self-center text-base tabular-nums">
                                        +{hiddenPlayers}
                                    </span>
                                )}
                            </div>
                        )}
                    </CardContent>
                </Card>
            </Link>
        </Latest>
    )
}
