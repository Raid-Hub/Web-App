"use client"

import { Collection } from "@discordjs/collection"
import { useCallback, useMemo, type ComponentPropsWithoutRef, type ReactNode } from "react"
import { usePageProps } from "~/components/PageWrapper"
import ReloadArrow from "~/components/icons/ReloadArrow"
import { ProfileError } from "~/components/profile/ProfileError"
import { useRaidHubManifest } from "~/components/providers/RaidHubManifestManager"
import { useLocalStorage } from "~/hooks/util/useLocalStorage"
import { useQueryParams } from "~/hooks/util/useQueryParams"
import { type ProfileProps } from "~/lib/profile/types"
import { useLinkedProfiles } from "~/services/bungie/hooks"
import { RaidHubError } from "~/services/raidhub/RaidHubError"
import { useRaidHubActivities, useRaidHubPlayers } from "~/services/raidhub/hooks"
import {
    type RaidHubGauntletRaceEntry,
    type RaidHubInstanceForPlayer,
    type RaidHubPantheonVersionFirstEntry,
    type RaidHubWorldFirstEntry
} from "~/services/raidhub/types"
import { Switch } from "~/shad/switch"
import { ActivityHistoryLayout } from "./ActivityHistoryLayout"
import { FilterContextProvider } from "./FilterContext"
import { FilterSelect } from "./FilterSelect"
import { PantheonLayout } from "./PantheonLayout"
import { RaidCardContext } from "./RaidCardContext"
import { Teammates } from "./Teammates"
import RaidCard from "./card/RaidCard"
import { InstanceFinder } from "./finder/InstanceFinder"

type TabTitle = "classic" | "pantheon" | "history" | "teammates" | "finder"

export const RaidsWrapper = () => {
    const { destinyMembershipId, destinyMembershipType, ready } = usePageProps<ProfileProps>()

    const { data: membershipsData, isFetched: areMembershipsFetched } = useLinkedProfiles({
        membershipId: destinyMembershipId
    })

    const destinyMemberships = useMemo(
        () =>
            membershipsData?.profiles.map(p => ({
                destinyMembershipId: p.membershipId,
                membershipType: p.membershipType
            })) ?? [
                // Fallback to the only current profile if the linked profiles are not yet fetched
                {
                    destinyMembershipId: destinyMembershipId,
                    membershipType: destinyMembershipType
                }
            ],
        [membershipsData, destinyMembershipId, destinyMembershipType]
    )

    // Memoize the membership IDs for the players queries, otherwise the queries will re-render
    // every time the component re-renders
    const membershipIds = useMemo(
        () => destinyMemberships.map(dm => dm.destinyMembershipId),
        [destinyMemberships]
    )

    const {
        players,
        refetch: refetchPlayers,
        isLoading: isLoadingPlayers,
        errors: playerErrors
    } = useRaidHubPlayers(membershipIds, {
        enabled: ready
    })

    const {
        activities,
        isLoading: isLoadingActivities,
        refresh: refreshActivities
    } = useRaidHubActivities(membershipIds)

    const { listedRaidIds, pantheonIds } = useRaidHubManifest()

    const leaderboardEntriesByRaid = useMemo(() => {
        const raidToData = new Collection<number, RaidHubWorldFirstEntry | null>(
            listedRaidIds.map(raid => [raid, null])
        )

        players.forEach(p => {
            Object.entries(p.worldFirstEntries).forEach(([activityId, entry]) => {
                if (!entry) return
                const curr = raidToData.get(Number(activityId))
                if (!curr || entry.timeAfterLaunch < curr.timeAfterLaunch)
                    raidToData.set(Number(activityId), entry)
            })
        })

        return raidToData
    }, [listedRaidIds, players])

    const gauntletRaceEntry = useMemo(() => {
        let best: RaidHubGauntletRaceEntry | null = null

        players.forEach(p => {
            const entry = p.gauntletRaceEntry
            if (!entry) return
            if (!best || entry.rank < best.rank) {
                best = entry
            }
        })

        return best
    }, [players])

    const pantheonVersionFirstEntries = useMemo(() => {
        const entries = new Collection<number, RaidHubPantheonVersionFirstEntry>()

        players.forEach(p => {
            Object.values(p.pantheonVersionFirstEntries ?? {}).forEach(entry => {
                if (!entry) return
                const curr = entries.get(entry.versionId)
                if (!curr || entry.rank < curr.rank) {
                    entries.set(entry.versionId, entry)
                }
            })
        })

        return entries
    }, [players])

    const activitiesByRaid = useMemo(() => {
        if (isLoadingActivities) return null

        const coll = new Collection<number, Collection<string, RaidHubInstanceForPlayer>>()
        activities.forEach(a => {
            if (!coll.has(a.activityId)) coll.set(a.activityId, new Collection())
            coll.get(a.activityId)!.set(a.instanceId, a)
        })
        return coll
    }, [activities, isLoadingActivities])

    const { validatedSearchParams, set } = useQueryParams<{
        tab: TabTitle
    }>()

    const [isExpanded, setIsExpanded] = useLocalStorage<boolean>("raid-cards-expanded", false)
    const [tabLocal, setTabLocal] = useLocalStorage<TabTitle>("player-profile-tab", "classic")

    const setTab = useCallback(
        (tab: TabTitle) => {
            setTabLocal(tab)
            set("tab", tab)
        },
        [setTabLocal, set]
    )

    const tab = validatedSearchParams.get("tab") ?? tabLocal

    const TabView = useMemo(() => {
        switch (tab) {
            case "classic":
                return (
                    <section className="relative grid w-full grid-cols-[repeat(auto-fill,minmax(min(325px,100%),1fr))] gap-6 max-md:grid-cols-[repeat(auto-fill,minmax(min(300px,100%),1fr))]">
                        {listedRaidIds.map(raidId => (
                            <RaidCardContext
                                key={raidId}
                                activities={activitiesByRaid?.get(raidId)}
                                isLoadingActivities={isLoadingActivities || !areMembershipsFetched}
                                raidId={raidId}>
                                <RaidCard
                                    leaderboardEntry={leaderboardEntriesByRaid?.get(raidId) ?? null}
                                    isExpanded={isExpanded}
                                />
                            </RaidCardContext>
                        ))}
                    </section>
                )
            case "pantheon":
                return (
                    <PantheonLayout
                        instances={pantheonIds.map(
                            id => activitiesByRaid?.get(id) ?? new Collection()
                        )}
                        isLoading={isLoadingActivities || !areMembershipsFetched}
                        isExpanded={isExpanded}
                        gauntletRaceEntry={gauntletRaceEntry}
                        pantheonVersionFirstEntries={pantheonVersionFirstEntries}
                    />
                )
            case "history":
                return (
                    <ActivityHistoryLayout
                        activities={activities}
                        isLoading={isLoadingActivities}
                        profileMembershipIds={membershipIds}
                    />
                )
            case "teammates":
                return <Teammates />
            case "finder":
                return <InstanceFinder />
            default:
                return null
        }
    }, [
        tab,
        listedRaidIds,
        pantheonIds,
        isLoadingActivities,
        areMembershipsFetched,
        activities,
        activitiesByRaid,
        leaderboardEntriesByRaid,
        gauntletRaceEntry,
        pantheonVersionFirstEntries,
        isExpanded,
        membershipIds
    ])

    const isLoadingMainData = !ready || isLoadingPlayers || isLoadingActivities

    return (
        <FilterContextProvider>
            <ProfileError error={playerErrors.find(e => e instanceof RaidHubError)} />
            <div className="flex max-w-full min-w-full flex-row flex-wrap items-center justify-between gap-4">
                <div role="tablist" className="flex flex-wrap items-end justify-start p-2">
                    <Tab selected={tab === "classic"} onClick={() => setTab("classic")}>
                        Classic
                    </Tab>
                    <Tab selected={tab === "pantheon"} onClick={() => setTab("pantheon")}>
                        Pantheon
                    </Tab>
                    <Tab selected={tab === "history"} onClick={() => setTab("history")}>
                        History
                    </Tab>
                    <Tab selected={tab === "teammates"} onClick={() => setTab("teammates")}>
                        Teammates
                    </Tab>
                    <Tab selected={tab === "finder"} onClick={() => setTab("finder")}>
                        Finder
                    </Tab>
                </div>
                <div className="flex items-center justify-center gap-4">
                    {(tab === "classic" || tab === "pantheon") && (
                        <>
                            <ToolbarItem label="Filter">
                                <FilterSelect />
                            </ToolbarItem>
                            <ToolbarItem label="Expanded">
                                <Switch
                                    id="expand-cards"
                                    checked={isExpanded}
                                    onCheckedChange={setIsExpanded}
                                />
                            </ToolbarItem>
                        </>
                    )}
                    {tab !== "teammates" && (
                        <ToolbarItem label="Refresh">
                            <ReloadArrow
                                onClick={() => {
                                    if (!isLoadingMainData) {
                                        refetchPlayers()
                                        refreshActivities()
                                    }
                                }}
                                sx={20}
                                color={isLoadingMainData ? "lightGray" : "white"}
                                hoverColor={isLoadingMainData ? undefined : "orange"}
                                cursor={isLoadingMainData ? "not-allowed" : "pointer"}
                            />
                        </ToolbarItem>
                    )}
                </div>
            </div>
            {TabView}
        </FilterContextProvider>
    )
}

const Tab = ({
    selected,
    ...props
}: Omit<ComponentPropsWithoutRef<"button">, "role" | "type"> & { selected: boolean }) => (
    <button
        type="button"
        role="tab"
        aria-selected={selected}
        className="text-fg-secondary border-line-dark aria-selected:border-brand my-[0.2em] cursor-pointer border-b-[1.5px] bg-transparent p-2 text-base font-light tracking-[0.25cap] uppercase transition-[border] duration-150 ease-in max-md:text-[0.75rem]"
        {...props}
    />
)

const ToolbarItem = ({ label, children }: { label: string; children: ReactNode }) => (
    <div className="flex flex-col items-center justify-center gap-[0.4rem] p-[0.2rem]">
        <h4 className="text-fg-secondary m-0 text-[0.75rem] font-light tracking-[0.25cap] uppercase">
            {label}
        </h4>
        {children}
    </div>
)
