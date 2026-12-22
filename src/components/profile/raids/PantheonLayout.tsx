import { Collection } from "@discordjs/collection"
import { useCallback, useMemo } from "react"
import { useRaidHubManifest } from "~/components/providers/RaidHubManifestManager"
import { PANTHEON_V2_FULL_VERSION_IDS } from "~/lib/manifest/pantheon"
import { type RaidHubInstanceForPlayer } from "~/services/raidhub/types"
import { RaidCardContext } from "./RaidCardContext"
import RaidCard from "./card/RaidCard"

const getPantheonSectionTitle = (activityName: string) => {
    if (activityName === "Pantheon") return activityName
    const prefix = "Pantheon: "
    return activityName.startsWith(prefix) ? activityName.slice(prefix.length) : activityName
}

const PantheonSectionHeader = ({ title }: { title: string }) => (
    <header className="border-line border-b pb-3">
        {title !== "Pantheon" && (
            <span className="text-subtle block text-[10px] font-medium tracking-widest uppercase sm:text-[11px]">
                Pantheon
            </span>
        )}
        <h3 className="truncate text-base font-semibold sm:text-lg">{title}</h3>
    </header>
)

const PantheonModeGrid = ({
    modes,
    instancesByMode,
    isLoading,
    isExpanded,
    getActivityIdForVersion
}: {
    modes: readonly number[]
    instancesByMode: Collection<number, Collection<string, RaidHubInstanceForPlayer>> | null
    isLoading: boolean
    isExpanded: boolean
    getActivityIdForVersion: (versionId: number) => number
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
                    <RaidCard leaderboardEntry={null} isExpanded={isExpanded} />
                </RaidCardContext>
            ))}
    </section>
)

export const PantheonLayout = ({
    instances,
    isLoading,
    isExpanded
}: {
    instances: Collection<string, RaidHubInstanceForPlayer>[]
    isExpanded: boolean
    isLoading: boolean
}) => {
    const {
        pantheonIds,
        pantheonVersions,
        versionDefinitions,
        activePantheonIds,
        getActivityString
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
                    return {
                        activityId,
                        title: getPantheonSectionTitle(getActivityString(activityId)),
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
                    <PantheonSectionHeader title={section.title} />
                    <PantheonModeGrid
                        modes={section.modes}
                        instancesByMode={instancesByMode}
                        isLoading={isLoading}
                        isExpanded={isExpanded}
                        getActivityIdForVersion={getActivityIdForVersion}
                    />
                </section>
            ))}
        </div>
    )
}
