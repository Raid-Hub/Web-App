"use client"

import { Collection } from "@discordjs/collection"
import { useMemo, useState } from "react"
import { CloudflareActivitySplash } from "~/components/CloudflareImage"
import { Loading } from "~/components/Loading"
import { useRaidCardContext } from "~/components/profile/raids/RaidCardContext"
import { WeeklyProgress } from "~/components/profile/raids/expanded/WeeklyProgress"
import { useLocale } from "~/components/providers/LocaleManager"
import { useRaidHubManifest } from "~/components/providers/RaidHubManifestManager"
import { basicActivityFilter, useRaidTags } from "~/hooks/profile/useRaidTags"
import { useTimeout } from "~/hooks/util/useTimeout"
import {
    type RaidHubInstanceForPlayer,
    type RaidHubWorldFirstEntry
} from "~/services/raidhub/types"
import { Card } from "~/shad/card"
import { medianElement } from "~/util/math"
import { formattedNumber, secondsToHMS, secondsToYDHMS } from "~/util/presentation/formatting"
import BigNumberStatItem from "./BigNumberStatItem"
import DotGraphWrapper, { DOTS_CONTAINER_CLASS, FULL_HEIGHT } from "./DotGraph"
import RaceTagLabel from "./RaceTagLabel"
import RaidTagLabel from "./RaidTagLabel"

export default function RaidCard({
    leaderboardEntry,
    isExpanded
}: {
    leaderboardEntry: RaidHubWorldFirstEntry | null
    isExpanded?: boolean
}) {
    const { activities, isLoadingActivities, raidId, versionId } = useRaidCardContext()
    const { getVersionString, resprisedRaidIds, isChallengeMode, getActivityDefinition } =
        useRaidHubManifest()
    const { locale } = useLocale()

    const displayVersionId = versionId ?? raidId
    const activityDefinition = getActivityDefinition(raidId)

    const isReprisedRaid = resprisedRaidIds.includes(raidId)

    const [hoveredTag, setHoveredTag] = useState<string | null>(null)

    useTimeout(() => setHoveredTag(null), 2500, [hoveredTag])

    const recentClear = useMemo(
        () => activities?.findLast(a => a.player.completed && a.fresh) ?? null,
        [activities]
    )

    const tags = useRaidTags(activities ?? new Collection())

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
            isDayOne: instance.isDayOne,
            isWeekOne: instance.isWeekOne,
            isContest: instance.isContest,
            isChallengeMode: isChallengeMode(instance.versionId),
            rank: null
        }
    }, [activities, isReprisedRaid, isChallengeMode, leaderboardEntry, activityDefinition])

    const { fastestFullClear, averageClear, stats } = useMemo(() => {
        const freshFulls = activities?.filter(basicActivityFilter).filter(a => a.fresh)
        const fastestFullClear = freshFulls?.size
            ? freshFulls?.reduce<RaidHubInstanceForPlayer>((curr, nxt) =>
                  nxt.duration < curr.duration ? nxt : curr
              )
            : undefined

        const averageClear = freshFulls
            ? medianElement(freshFulls.toSorted((a, b) => a.duration - b.duration))
            : undefined

        // TODO: Implement this
        // const now = new Date()
        // const nextReset = new Date(now)

        // let daysToAdd = 2 - now.getUTCDay()
        // if (daysToAdd < 0) daysToAdd += 7 // If it's past Tuesday, add a week
        // if (daysToAdd === 0 && now.getUTCHours() >= 17) {
        //     // If it's Tuesday but past 17:00, wait for next Tuesday
        //     daysToAdd = 7
        // }

        // nextReset.setUTCHours(17, 0, 0, 0)
        // nextReset.setUTCDate(now.getUTCDate() + daysToAdd)

        // const millisecondsInWeek = 604800000
        // const uniqueLootedCharacterWeeks = new Set<string>()
        // activities
        //     ?.filter(a => a.player.completed)
        //     .forEach(a => {
        //         const reverseWeekNum = Math.ceil(
        //             (nextReset.getTime() - new Date(a.dateCompleted).getTime()) / millisecondsInWeek
        //         )
        //         // +
        //         uniqueLootedCharacterWeeks.add(a.player.characterId + reverseWeekNum)
        //     })

        const stats = activities?.reduce(
            (acc, curr) => {
                acc.timePlayedSeconds += curr.player.timePlayedSeconds
                if (curr.player.completed) {
                    acc.sherpas += curr.player.sherpas
                    if (curr.playerCount <= 3) {
                        acc.lowmans++
                    }
                }
                return acc
            },
            {
                timePlayedSeconds: 0,
                sherpas: 0,
                lowmans: 0
            }
        )

        return { fastestFullClear, averageClear, stats }
    }, [activities])

    return (
        <Card className="hover:border-line-strong bg-card/65 flex-1 basis-0 gap-0 overflow-hidden transition-colors">
            <div className="relative flex max-h-full min-h-[180px] min-w-[320px] overflow-hidden">
                <CloudflareActivitySplash
                    className="h-full max-h-full w-full scale-[1.15] object-cover opacity-95 transition-all duration-[600ms] ease-in-out hover:scale-[1.2]"
                    priority
                    width={960}
                    height={540}
                    activityId={raidId}
                    versionId={versionId}
                />
                <div className="from-background/90 absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t to-transparent" />
                <div className="absolute top-0 w-full">
                    {firstContestClear && (
                        <RaceTagLabel
                            rank={firstContestClear.rank}
                            instanceId={firstContestClear.instanceId}
                            isChallenge={firstContestClear.isChallengeMode}
                            isDayOne={firstContestClear.isDayOne}
                            isContest={firstContestClear.isContest}
                            isWeekOne={firstContestClear.isWeekOne}
                            setActiveId={setHoveredTag}
                        />
                    )}
                </div>
                <div className="absolute bottom-4 px-4">
                    <div className="mb-1.5 flex flex-wrap items-center gap-1.5">
                        {tags?.map(tag => (
                            <RaidTagLabel
                                completed={tag.activity.completed}
                                key={tag.activity.instanceId}
                                activityId={tag.activity.activityId}
                                versionId={tag.activity.versionId}
                                setActiveId={setHoveredTag}
                                instanceId={tag.activity.instanceId}
                                isBestPossible={tag.bestPossible}
                                playerCount={tag.activity.playerCount}
                                fresh={tag.activity.fresh}
                                flawless={tag.activity.flawless}
                                isContest={tag.activity.isContest}
                            />
                        ))}
                    </div>
                    <span className="text-lg font-extrabold text-white uppercase [text-shadow:3px_3px_3px_rgb(0_0_0/0.6)] sm:text-xl">
                        {activityDefinition?.isRaid
                            ? activityDefinition.name
                            : getVersionString(displayVersionId)}
                    </span>
                </div>
            </div>
            <div className="h-full bg-black/20 px-6">
                <div className="relative flex items-stretch justify-between gap-2">
                    {" "}
                    {isLoadingActivities ? (
                        <div className={DOTS_CONTAINER_CLASS} style={{ height: FULL_HEIGHT }}>
                            <Loading $alpha={0.75} />
                        </div>
                    ) : (
                        <DotGraphWrapper activities={activities} targetDot={hoveredTag} />
                    )}
                    <div className="ml-4 flex flex-[0] flex-col justify-center">
                        <BigNumberStatItem
                            displayValue={activities?.filter(a => a.player.completed).size ?? 0}
                            isLoading={isLoadingActivities}
                            name={"Total\nClears"}
                            extraLarge={true}
                        />
                    </div>
                </div>

                <div className="border-line flex flex-wrap items-start justify-around gap-4 border-t p-4 text-center">
                    <BigNumberStatItem
                        displayValue={
                            recentClear ? secondsToHMS(recentClear.duration, false) : "N/A"
                        }
                        isLoading={isLoadingActivities}
                        name="Recent"
                        href={recentClear ? `/pgcr/${recentClear.instanceId}` : undefined}
                    />
                    <BigNumberStatItem
                        displayValue={
                            fastestFullClear
                                ? secondsToHMS(fastestFullClear.duration, false)
                                : "N/A"
                        }
                        isLoading={isLoadingActivities}
                        name="Fastest"
                        href={fastestFullClear ? `/pgcr/${fastestFullClear.instanceId}` : undefined}
                    />
                    <BigNumberStatItem
                        displayValue={
                            averageClear ? secondsToHMS(averageClear.duration, false) : "N/A"
                        }
                        isLoading={isLoadingActivities}
                        name="Average"
                        href={averageClear ? `/pgcr/${averageClear.instanceId}` : undefined}
                    />
                </div>
                {isExpanded && (
                    <>
                        <div className="border-line flex flex-wrap items-start justify-around gap-4 border-t p-4 text-center">
                            <BigNumberStatItem
                                displayValue={
                                    stats ? secondsToYDHMS(stats.timePlayedSeconds, 2) : 0
                                }
                                isLoading={isLoadingActivities}
                                name="Time Played"
                            />
                            <BigNumberStatItem
                                displayValue={stats ? formattedNumber(stats.sherpas, locale) : 0}
                                isLoading={isLoadingActivities}
                                name="Sherpas"
                            />
                            <BigNumberStatItem
                                displayValue={stats ? formattedNumber(stats.lowmans, locale) : 0}
                                isLoading={isLoadingActivities}
                                name="Lowmans"
                            />
                            {/* <BigNumberStatItem
                                displayValue={formattedNumber(looted, locale)}
                                isLoading={isLoadingActivities}
                                name="Looted"
                            /> */}
                        </div>
                        {activityDefinition?.isRaid && !activityDefinition.isSunset && (
                            <WeeklyProgress raid={activityDefinition.id} />
                        )}
                    </>
                )}
            </div>
        </Card>
    )
}
