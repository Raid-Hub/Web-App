"use client"

import { Collection } from "@discordjs/collection"
import { useMemo, useState } from "react"
import { CloudflareActivitySplash } from "~/components/CloudflareImage"
import { useRaidCardContext } from "~/components/profile/raids/RaidCardContext"
import { ActivitySeal } from "~/components/profile/seals/ActivitySeal"
import { useRaidHubManifest } from "~/components/providers/RaidHubManifestManager"
import { useFormatLocale, useTranslations } from "~/components/providers/SiteLanguageProvider"
import { useInstanceLoadouts } from "~/hooks/profile/useInstanceLoadouts"
import { useRaidTags } from "~/hooks/profile/useRaidTags"
import { useTagInstanceChoices } from "~/hooks/profile/useTagInstanceChoices"
import { useTimeout } from "~/hooks/util/useTimeout"
import { medianElement } from "~/lib/math"
import { secondsToHMS } from "~/lib/presentation/formatting"
import { RaidSummary } from "~/lib/profile/RaidSummary"
import { RaidTags } from "~/lib/profile/RaidTags"
import profileRaids from "~/messages/en/profile-raids.json"
import {
    type RaidHubInstanceForPlayer,
    type RaidHubWorldFirstEntry
} from "~/services/raidhub/types"
import { Card } from "~/shad/card"
import { Skeleton } from "~/shad/skeleton"
import BigNumberStatItem from "./BigNumberStatItem"
import DotGraphWrapper, { DOTS_CONTAINER_CLASS, FULL_HEIGHT } from "./DotGraph"
import { FlawlessTriumphTag } from "./FlawlessTriumphTag"
import RaceTagLabel from "./RaceTagLabel"
import RaidGoals from "./RaidGoals"
import RaidTagLabel from "./RaidTagLabel"
import { RaidTagLoadoutLink } from "./RaidTagLoadoutLink"
import { SherpaRankLabel } from "./SherpaRankLabel"

export default function RaidCard({
    leaderboardEntry,
    sherpaRank = null
}: {
    sherpaRank?: number | null
    leaderboardEntry:
        | (Omit<RaidHubWorldFirstEntry, "rank"> & {
              rank: number | null
              versionLabel?: string | null
          })
        | null
}) {
    const formatLocale = useFormatLocale()
    const { activities, isLoadingActivities, raidId, versionId } = useRaidCardContext()
    const { t } = useTranslations("profile-raids", profileRaids)
    const { getVersionString, resprisedRaidIds, isChallengeMode, getActivityDefinition } =
        useRaidHubManifest()

    const displayVersionId = versionId ?? raidId
    const activityDefinition = getActivityDefinition(raidId)

    const isReprisedRaid = resprisedRaidIds.includes(raidId)

    const [hoveredTag, setHoveredTag] = useState<string | null>(null)

    useTimeout(() => setHoveredTag(null), 2500, [hoveredTag])

    const recentClear = useMemo(
        () => activities?.findLast(a => a.player.completed && a.fresh) ?? null,
        [activities]
    )

    const tagChoices = useTagInstanceChoices(raidId)
    const tags = useRaidTags(activities ?? new Collection(), tagChoices)
    const loadouts = useInstanceLoadouts()

    const firstContestClear = useMemo(() => {
        if (!activityDefinition) {
            return null
        }

        if (leaderboardEntry) {
            return leaderboardEntry
        }

        const elligibleActs = activities?.filter(a => !a.isBlacklisted && a.player.completed)
        if (!elligibleActs || elligibleActs.size === 0) return null

        const getEarliest = (col?: Collection<string, RaidHubInstanceForPlayer>) => {
            if (!col || col.size === 0) return null
            const arr = Array.from(col.values())
            return arr.reduce((min, curr) =>
                new Date(curr.dateCompleted) < new Date(min.dateCompleted) ? curr : min
            )
        }

        // Priority: challenge (for reprised raids) -> contest day one -> contest -> day one -> week one
        let instance = null

        if (isReprisedRaid) {
            instance = getEarliest(elligibleActs.filter(a => isChallengeMode(a.versionId)))
        }

        if (!instance) {
            instance =
                getEarliest(elligibleActs.filter(a => a.isContest && a.isDayOne)) ??
                getEarliest(elligibleActs.filter(a => a.isContest)) ??
                getEarliest(elligibleActs.filter(a => a.isDayOne)) ??
                getEarliest(elligibleActs.filter(a => a.isWeekOne))
        }

        if (!instance) return null

        return {
            instanceId: instance.instanceId,
            isGauntletRace: false,
            isDayOne: instance.isDayOne,
            isWeekOne: instance.isWeekOne,
            isContest: instance.isContest,
            isChallengeMode: isChallengeMode(instance.versionId),
            rank: null
        }
    }, [activities, isReprisedRaid, isChallengeMode, leaderboardEntry, activityDefinition])

    const sherpas = useMemo(
        () =>
            activities?.reduce((sum, a) => sum + (a.player.completed ? a.player.sherpas : 0), 0) ??
            0,
        [activities]
    )

    const { fastestFullClear, averageClear } = useMemo(() => {
        const freshFulls = activities?.filter(RaidTags.isEligible).filter(a => a.fresh)
        const fastestFullClear = freshFulls?.size
            ? freshFulls.reduce<RaidHubInstanceForPlayer>((curr, nxt) =>
                  nxt.duration < curr.duration ? nxt : curr
              )
            : undefined

        const averageClear = freshFulls
            ? medianElement(freshFulls.toSorted((a, b) => a.duration - b.duration))
            : undefined

        return { fastestFullClear, averageClear }
    }, [activities])

    const clearBreakdown = useMemo(
        () => RaidSummary.clearBreakdown(Array.from(activities?.values() ?? [])),
        [activities]
    )

    return (
        <Card className="hover:border-line-strong bg-card/65 relative flex-1 basis-0 gap-0 overflow-hidden transition-colors">
            <div className="relative flex max-h-full min-h-[180px] min-w-[320px] overflow-hidden">
                <CloudflareActivitySplash
                    className="h-full max-h-full w-full scale-[1.15] object-cover opacity-95 transition-all duration-[600ms] ease-in-out hover:scale-[1.2]"
                    width={960}
                    height={540}
                    sizes="(min-width: 1280px) 400px, (min-width: 640px) 50vw, 100vw"
                    activityId={raidId}
                    versionId={versionId}
                />
                <div className="from-background/90 absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t to-transparent" />
                <div className="absolute top-0 w-full">
                    {firstContestClear && (
                        <RaceTagLabel
                            rank={firstContestClear.rank}
                            instanceId={firstContestClear.instanceId}
                            isGauntletRace={firstContestClear.isGauntletRace}
                            versionLabel={
                                "versionLabel" in firstContestClear
                                    ? firstContestClear.versionLabel
                                    : null
                            }
                            isChallenge={firstContestClear.isChallengeMode}
                            isDayOne={firstContestClear.isDayOne}
                            isContest={firstContestClear.isContest}
                            isWeekOne={firstContestClear.isWeekOne}
                            setActiveId={setHoveredTag}
                        />
                    )}
                </div>
                <div className="absolute bottom-4 pr-16 pl-4">
                    <div className="mb-1.5 flex flex-wrap items-center gap-1.5">
                        {tags?.map(tag => (
                            <div key={tag.activity.instanceId} className="flex items-stretch">
                                <RaidTagLabel
                                    completed={tag.activity.completed}
                                    activityId={tag.activity.activityId}
                                    versionId={tag.activity.versionId}
                                    setActiveId={setHoveredTag}
                                    instanceId={tag.activity.instanceId}
                                    isBestPossible={tag.bestPossible}
                                    playerCount={tag.activity.playerCount}
                                    fresh={tag.activity.fresh}
                                    flawless={tag.activity.flawless}
                                    isContest={tag.activity.isContest}
                                    skullHashes={tag.activity.skullHashes}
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
                    <span className="text-lg font-extrabold text-white uppercase [text-shadow:3px_3px_3px_rgb(0_0_0/0.6)] sm:text-xl">
                        {activityDefinition?.isRaid
                            ? activityDefinition.name
                            : getVersionString(displayVersionId)}
                    </span>
                </div>
                {versionId === undefined && (
                    <ActivitySeal activityId={raidId} className="absolute right-3 bottom-3" />
                )}
            </div>
            <div className="h-full bg-black/20 px-6">
                <div className="relative flex items-stretch justify-between gap-2">
                    {" "}
                    {isLoadingActivities ? (
                        <div className={DOTS_CONTAINER_CLASS} style={{ height: FULL_HEIGHT }}>
                            <Skeleton className="h-full w-full rounded-[inherit] bg-[rgb(20_20_20/0.75)]" />
                        </div>
                    ) : (
                        <DotGraphWrapper activities={activities} targetDot={hoveredTag} />
                    )}
                    <div className="ml-4 flex flex-[0] flex-col justify-center">
                        <BigNumberStatItem
                            displayValue={clearBreakdown.clears}
                            isLoading={isLoadingActivities}
                            name={t("card.totalClears")}
                            extraLarge={true}
                            title={t(
                                clearBreakdown.unknown
                                    ? "card.clearBreakdownUnknown"
                                    : "card.clearBreakdown",
                                clearBreakdown
                            )}
                        />
                    </div>
                </div>

                <div className="border-line @container border-t py-4">
                    <div className="-mx-3 grid grid-cols-2 items-start gap-x-2 gap-y-4 text-center @[280px]:flex @[280px]:justify-around">
                        <BigNumberStatItem
                            displayValue={
                                recentClear
                                    ? secondsToHMS(recentClear.duration, false, formatLocale)
                                    : t("card.notAvailable")
                            }
                            isLoading={isLoadingActivities}
                            name={t("card.recent")}
                            href={recentClear ? `/pgcr/${recentClear.instanceId}` : undefined}
                        />
                        <BigNumberStatItem
                            displayValue={
                                fastestFullClear
                                    ? secondsToHMS(fastestFullClear.duration, false, formatLocale)
                                    : t("card.notAvailable")
                            }
                            isLoading={isLoadingActivities}
                            name={t("card.fastest")}
                            href={
                                fastestFullClear
                                    ? `/pgcr/${fastestFullClear.instanceId}`
                                    : undefined
                            }
                        />
                        <BigNumberStatItem
                            displayValue={
                                averageClear
                                    ? secondsToHMS(averageClear.duration, false, formatLocale)
                                    : t("card.notAvailable")
                            }
                            isLoading={isLoadingActivities}
                            name={t("card.average")}
                            href={averageClear ? `/pgcr/${averageClear.instanceId}` : undefined}
                        />
                        <BigNumberStatItem
                            displayValue={sherpas}
                            isLoading={isLoadingActivities}
                            name={t("card.sherpas")}
                        />
                    </div>
                </div>
                {versionId === undefined && <RaidGoals />}
            </div>
            {sherpaRank && <SherpaRankLabel rank={sherpaRank} />}
        </Card>
    )
}
