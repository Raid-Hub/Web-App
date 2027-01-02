import { Collection } from "@discordjs/collection"
import { useCallback, useMemo } from "react"
import { useRaidHubManifest } from "~/components/providers/RaidHubManifestManager"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { PANTHEON_V2_FULL_VERSION_IDS } from "~/lib/manifest/pantheon"
import { suppressesDayOnePlacement } from "~/lib/pgcr/leaderboard-tag"
import profileRaids from "~/messages/en/profile-raids.json"
import {
    type RaidHubGauntletRaceEntry,
    type RaidHubInstanceForPlayer,
    type RaidHubPantheonVersionFirstEntry,
    type RaidHubWorldFirstEntry
} from "~/services/raidhub/types"
import { ActivitySeal } from "../seals/ActivitySeal"
import { RaidCardContext } from "./RaidCardContext"
import RaidCard from "./card/RaidCard"

const getPantheonSectionTitle = (activityName: string, isPantheon: boolean) => {
    const separator = isPantheon ? activityName.indexOf(":") : -1
    return {
        title: separator < 0 ? activityName : activityName.slice(separator + 1).trim(),
        showPantheonLabel: separator >= 0
    }
}

const PantheonSectionHeader = ({
    activityId,
    title,
    showPantheonLabel
}: {
    activityId: number
    title: string
    showPantheonLabel: boolean
}) => {
    const { t } = useTranslations("profile-raids", profileRaids)

    return (
        <header className="border-line relative border-b pr-12 pb-3">
            <ActivitySeal activityId={activityId} className="absolute right-0 bottom-2" />
            {showPantheonLabel && (
                <span className="text-subtle block text-[10px] font-medium tracking-widest uppercase sm:text-[11px]">
                    {t("pantheon.heading")}
                </span>
            )}
            <h3 className="truncate text-base font-semibold sm:text-lg">{title}</h3>
        </header>
    )
}

const toGauntletRaceLeaderboardEntry = (
    entry: RaidHubGauntletRaceEntry,
    activityId: number
): RaidHubWorldFirstEntry => ({
    activityId,
    instanceId: entry.instanceId,
    timeAfterLaunch: 0,
    rank: entry.rank,
    isDayOne: false,
    isContest: false,
    isWeekOne: false,
    isChallengeMode: false,
    isGauntletRace: true
})

const toPantheonVersionFirstLeaderboardEntry = (
    entry: RaidHubPantheonVersionFirstEntry,
    activityId: number,
    versionLabel: string
): Omit<RaidHubWorldFirstEntry, "rank"> & {
    rank: number | null
    versionLabel?: string | null
} => ({
    activityId,
    instanceId: entry.instanceId,
    timeAfterLaunch: 0,
    rank: entry.isDayOne && suppressesDayOnePlacement(entry.versionId) ? null : entry.rank,
    isDayOne: entry.isDayOne,
    isContest: false,
    isWeekOne: false,
    isChallengeMode: false,
    isGauntletRace: false,
    versionLabel: entry.isDayOne ? null : versionLabel
})

const resolvePantheonLeaderboardEntry = (
    mode: number,
    activityId: number,
    gauntletRaceEntry: RaidHubGauntletRaceEntry | null,
    pantheonVersionFirstEntries: Collection<number, RaidHubPantheonVersionFirstEntry>,
    getVersionString: (versionId: number) => string
):
    | (Omit<RaidHubWorldFirstEntry, "rank"> & {
          rank: number | null
          versionLabel?: string | null
      })
    | null => {
    const versionFirst = pantheonVersionFirstEntries.get(mode) ?? null
    const gauntlet = gauntletRaceEntry?.versionId === mode ? gauntletRaceEntry : null

    if (gauntlet) {
        return toGauntletRaceLeaderboardEntry(gauntlet, activityId)
    }

    if (versionFirst) {
        return toPantheonVersionFirstLeaderboardEntry(
            versionFirst,
            activityId,
            getVersionString(mode)
        )
    }

    return null
}

const PantheonModeGrid = ({
    modes,
    instancesByMode,
    isLoading,
    getActivityIdForVersion,
    gauntletRaceEntry,
    pantheonVersionFirstEntries,
    getVersionString
}: {
    modes: readonly number[]
    instancesByMode: Collection<number, Collection<string, RaidHubInstanceForPlayer>> | null
    isLoading: boolean
    getActivityIdForVersion: (versionId: number) => number
    gauntletRaceEntry: RaidHubGauntletRaceEntry | null
    pantheonVersionFirstEntries: Collection<number, RaidHubPantheonVersionFirstEntry>
    getVersionString: (versionId: number) => string
}) => (
    <section className="relative grid w-full grid-cols-[repeat(auto-fill,minmax(min(325px,100%),1fr))] items-start gap-6 max-md:grid-cols-[repeat(auto-fill,minmax(min(300px,100%),1fr))]">
        {modes
            .toSorted((a, b) => b - a)
            .map(mode => (
                <RaidCardContext
                    key={mode}
                    activities={instancesByMode?.get(mode)}
                    isLoadingActivities={isLoading}
                    raidId={getActivityIdForVersion(mode)}
                    versionId={mode}>
                    <RaidCard
                        leaderboardEntry={resolvePantheonLeaderboardEntry(
                            mode,
                            getActivityIdForVersion(mode),
                            gauntletRaceEntry,
                            pantheonVersionFirstEntries,
                            getVersionString
                        )}
                    />
                </RaidCardContext>
            ))}
    </section>
)

export const PantheonLayout = ({
    instances,
    isLoading,
    gauntletRaceEntry,
    pantheonVersionFirstEntries
}: {
    instances: Collection<string, RaidHubInstanceForPlayer>[]
    isLoading: boolean
    gauntletRaceEntry: RaidHubGauntletRaceEntry | null
    pantheonVersionFirstEntries: Collection<number, RaidHubPantheonVersionFirstEntry>
}) => {
    const {
        pantheonIds,
        pantheonVersions,
        versionDefinitions,
        activePantheonIds,
        getActivityString,
        getVersionString
    } = useRaidHubManifest()

    const getActivityIdForVersion = useCallback(
        (versionId: number) =>
            versionDefinitions[versionId]?.associatedActivityId ?? activePantheonIds[0] ?? 102,
        [activePantheonIds, versionDefinitions]
    )

    const pantheonSections = useMemo(
        () =>
            pantheonIds
                .map(activityId => {
                    const modes = pantheonVersions.filter(
                        versionId =>
                            versionDefinitions[versionId]?.associatedActivityId === activityId
                    )
                    const fullVersions = modes.filter(id => PANTHEON_V2_FULL_VERSION_IDS.has(id))
                    const sectionTitle = getPantheonSectionTitle(
                        getActivityString(activityId),
                        pantheonIds.includes(activityId)
                    )
                    return {
                        activityId,
                        ...sectionTitle,
                        modes: fullVersions.length > 0 ? fullVersions : modes
                    }
                })
                .filter(section => section.modes.length > 0),
        [getActivityString, pantheonIds, pantheonVersions, versionDefinitions]
    )

    const instancesByMode = useMemo(() => {
        if (isLoading) return null

        const coll = new Collection<number, Collection<string, RaidHubInstanceForPlayer>>()
        instances.forEach(group => {
            group.forEach(instance => {
                if (!coll.has(instance.versionId)) coll.set(instance.versionId, new Collection())
                coll.get(instance.versionId)!.set(instance.instanceId, instance)
            })
        })
        return coll
    }, [instances, isLoading])

    return (
        <div className="flex w-full flex-col gap-8">
            {pantheonSections.map(section => (
                <section key={section.activityId} className="flex flex-col gap-4">
                    <PantheonSectionHeader
                        activityId={section.activityId}
                        title={section.title}
                        showPantheonLabel={section.showPantheonLabel}
                    />
                    <PantheonModeGrid
                        modes={section.modes}
                        instancesByMode={instancesByMode}
                        isLoading={isLoading}
                        getActivityIdForVersion={getActivityIdForVersion}
                        gauntletRaceEntry={gauntletRaceEntry}
                        pantheonVersionFirstEntries={pantheonVersionFirstEntries}
                        getVersionString={getVersionString}
                    />
                </section>
            ))}
        </div>
    )
}
