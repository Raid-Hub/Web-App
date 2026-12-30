"use client"

import { useState } from "react"
import { CloudflareActivitySplash } from "~/components/CloudflareImage"
import { useRaidHubManifest } from "~/components/providers/RaidHubManifestManager"
import { useFormatLocale, useTranslations } from "~/components/providers/SiteLanguageProvider"
import { useRaidTags } from "~/hooks/profile/useRaidTags"
import { useTimeout } from "~/hooks/util/useTimeout"
import { secondsToHMS } from "~/lib/presentation/formatting"
import { type SharedHistory } from "~/lib/profile/SharedHistory"
import profileRaids from "~/messages/en/profile-raids.json"
import profileTogether from "~/messages/en/profile-together.json"
import { type RaidHubInstanceForPlayer } from "~/services/raidhub/types"
import { Card } from "~/shad/card"
import { useRaidCardContext } from "../RaidCardContext"
import BigNumberStatItem from "../card/BigNumberStatItem"
import DotGraphWrapper from "../card/DotGraph"
import { FlawlessTriumphTag } from "../card/FlawlessTriumphTag"
import RaidTagLabel from "../card/RaidTagLabel"

/** A profile raid card for the raids two players share. Reads its raid from RaidCardContext. */
export const TogetherRaidCard = ({ history }: { history: SharedHistory }) => {
    const formatLocale = useFormatLocale()
    const { activities, raidId } = useRaidCardContext()
    const { t } = useTranslations("profile-raids", profileRaids)
    const { t: together } = useTranslations("profile-together", profileTogether)
    const { getActivityDefinition, getVersionString } = useRaidHubManifest()
    const tags = useRaidTags(activities!)
    const [hoveredTag, setHoveredTag] = useState<string | null>(null)
    useTimeout(() => setHoveredTag(null), 2500, [hoveredTag])

    const stats = history.stats(raidId)
    const activityDefinition = getActivityDefinition(raidId)
    // Pantheon art belongs to the version, so take the one the pair raided most recently
    const latestVersionId = activities!.last()?.versionId

    const time = (name: string, activity: RaidHubInstanceForPlayer | null) => (
        <BigNumberStatItem
            displayValue={
                activity
                    ? secondsToHMS(activity.duration, false, formatLocale)
                    : t("card.notAvailable")
            }
            isLoading={false}
            name={name}
            href={activity ? `/pgcr/${activity.instanceId}` : undefined}
        />
    )

    return (
        <Card className="bg-card/65 hover:border-line-strong gap-0 overflow-hidden transition-colors">
            <div className="relative aspect-video overflow-hidden">
                <CloudflareActivitySplash
                    className="h-full w-full scale-[1.15] object-cover opacity-95"
                    width={960}
                    height={540}
                    sizes="(min-width: 1280px) 400px, (min-width: 640px) 50vw, 100vw"
                    activityId={raidId}
                    versionId={latestVersionId}
                />
                <div className="from-background/90 absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t to-transparent" />
                <div className="absolute inset-x-4 bottom-4">
                    <div className="mb-1.5 flex flex-wrap items-center gap-1.5">
                        {tags.map(tag => (
                            <RaidTagLabel
                                key={tag.activity.instanceId}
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
                        ))}
                        <FlawlessTriumphTag tags={tags} />
                    </div>
                    <h3 className="text-lg font-extrabold text-white uppercase [text-shadow:3px_3px_3px_rgb(0_0_0/0.6)] sm:text-xl">
                        {activityDefinition?.name ?? getVersionString(raidId)}
                    </h3>
                </div>
            </div>
            <div className="bg-black/20 px-6">
                <div className="flex items-stretch justify-between gap-4">
                    <DotGraphWrapper activities={activities!} targetDot={hoveredTag} />
                    <div className="flex flex-col justify-center">
                        <BigNumberStatItem
                            displayValue={stats.clears}
                            isLoading={false}
                            name={t("card.totalClears")}
                            extraLarge
                        />
                    </div>
                </div>
                <div className="border-line flex justify-between gap-2 border-t py-4">
                    {time(t("card.recent"), stats.recent)}
                    {time(t("card.fastest"), stats.fastest)}
                    {time(t("card.average"), stats.average)}
                    <BigNumberStatItem
                        displayValue={stats.raids}
                        isLoading={false}
                        name={together("card.raids")}
                    />
                </div>
            </div>
        </Card>
    )
}
