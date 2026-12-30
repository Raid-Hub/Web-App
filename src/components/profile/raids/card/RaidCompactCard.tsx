"use client"

import { Collection } from "@discordjs/collection"
import { CloudflareActivitySplash } from "~/components/CloudflareImage"
import { useRaidCardContext } from "~/components/profile/raids/RaidCardContext"
import { useRaidHubManifest } from "~/components/providers/RaidHubManifestManager"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { useInstanceLoadouts } from "~/hooks/profile/useInstanceLoadouts"
import { useRaidTags } from "~/hooks/profile/useRaidTags"
import { useTagInstanceChoices } from "~/hooks/profile/useTagInstanceChoices"
import { RaidSummary } from "~/lib/profile/RaidSummary"
import profileRaids from "~/messages/en/profile-raids.json"
import { Card } from "~/shad/card"
import { Skeleton } from "~/shad/skeleton"
import { FlawlessTriumphTag } from "./FlawlessTriumphTag"
import RaidTagLabel from "./RaidTagLabel"
import { RaidTagLoadoutLink } from "./RaidTagLoadoutLink"
import { WeeklyClears } from "./WeeklyClears"

const IGNORE_HOVER = () => undefined

export const RaidCompactCard = () => {
    const { activities, isLoadingActivities, raidId, versionId } = useRaidCardContext()
    const { t } = useTranslations("profile-raids", profileRaids)
    const { getActivityDefinition, getVersionString } = useRaidHubManifest()
    const choices = useTagInstanceChoices(raidId)
    const tags = useRaidTags(activities ?? new Collection(), choices)
    const loadouts = useInstanceLoadouts()

    const activityDefinition = getActivityDefinition(raidId)
    const clearBreakdown = RaidSummary.clearBreakdown(Array.from(activities?.values() ?? []))

    return (
        <Card className="bg-card/65 relative h-36 gap-0 overflow-hidden">
            <CloudflareActivitySplash
                className="absolute inset-0 h-full w-full object-cover opacity-80"
                width={480}
                height={270}
                sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                activityId={raidId}
                versionId={versionId}
            />
            <div className="from-background/95 via-background/50 absolute inset-0 bg-gradient-to-t to-transparent" />
            <WeeklyClears compact />
            <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-3">
                <div className="min-w-0">
                    <div className="mb-1 flex flex-wrap items-center gap-1">
                        {tags.map(tag => (
                            <div key={tag.activity.instanceId} className="flex items-stretch">
                                <RaidTagLabel
                                    completed={tag.activity.completed}
                                    activityId={tag.activity.activityId}
                                    versionId={tag.activity.versionId}
                                    setActiveId={IGNORE_HOVER}
                                    instanceId={tag.activity.instanceId}
                                    isBestPossible={tag.bestPossible}
                                    playerCount={tag.activity.playerCount}
                                    fresh={tag.activity.fresh}
                                    flawless={tag.activity.flawless}
                                    isContest={tag.activity.isContest}
                                />
                                {loadouts?.[tag.activity.instanceId] && (
                                    <RaidTagLoadoutLink
                                        loadout={loadouts[tag.activity.instanceId]}
                                    />
                                )}
                            </div>
                        ))}
                        <FlawlessTriumphTag tags={tags ?? []} />
                    </div>
                    <span className="block truncate text-sm font-extrabold text-white uppercase [text-shadow:2px_2px_2px_rgb(0_0_0/0.6)]">
                        {activityDefinition?.isRaid
                            ? activityDefinition.name
                            : getVersionString(versionId ?? raidId)}
                    </span>
                </div>
                <div className="flex shrink-0 flex-col items-end leading-none">
                    {isLoadingActivities ? (
                        <Skeleton className="h-7 w-10" />
                    ) : (
                        <span
                            title={t(
                                clearBreakdown.unknown
                                    ? "card.clearBreakdownUnknown"
                                    : "card.clearBreakdown",
                                clearBreakdown
                            )}
                            className="text-2xl font-extrabold text-white tabular-nums">
                            {clearBreakdown.clears}
                        </span>
                    )}
                    <span className="text-subtle text-[10px] font-semibold tracking-wider uppercase">
                        {t("card.clears")}
                    </span>
                </div>
            </div>
        </Card>
    )
}
