"use client"

import { Collection } from "@discordjs/collection"
import { RefreshCw } from "lucide-react"
import { Fragment, useCallback, useEffect, useMemo, useState, type ReactNode } from "react"
import { usePageProps } from "~/components/PageWrapper"
import { ProfileError } from "~/components/profile/ProfileError"
import { useRaidHubManifest } from "~/components/providers/RaidHubManifestManager"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { useLocalStorage } from "~/hooks/util/useLocalStorage"
import { useQueryParams } from "~/hooks/util/useQueryParams"
import { PLATFORM_NAMES } from "~/lib/destiny/platformNames"
import { LinkedAccounts } from "~/lib/profile/LinkedAccounts"
import { RaidOrder } from "~/lib/profile/raidOrder"
import { type ProfileProps } from "~/lib/profile/types"
import { APPEARANCE_CHANGED_EVENT, AppearanceSettings } from "~/lib/storage/appearanceSettings"
import profileRaids from "~/messages/en/profile-raids.json"
import profileMessages from "~/messages/en/profile.json"
import { useLinkedProfiles } from "~/services/bungie/hooks"
import { RaidHubError } from "~/services/raidhub/RaidHubError"
import { useRaidHubActivities, useRaidHubPlayers } from "~/services/raidhub/hooks"
import {
    type RaidHubGauntletRaceEntry,
    type RaidHubInstanceForPlayer,
    type RaidHubPantheonVersionFirstEntry,
    type RaidHubWorldFirstEntry
} from "~/services/raidhub/types"
import { Button } from "~/shad/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "~/shad/tabs"
import { ActivityHistoryLayout } from "./ActivityHistoryLayout"
import { FilterContextProvider } from "./FilterContext"
import { FilterSelect } from "./FilterSelect"
import { PantheonLayout } from "./PantheonLayout"
import { RaidCardContext } from "./RaidCardContext"
import { RaidReorderBar } from "./RaidReorderBar"
import { Teammates } from "./Teammates"
import RaidCard from "./card/RaidCard"
import { RaidCompactCard } from "./card/RaidCompactCard"
import { InstanceFinder } from "./finder/InstanceFinder"

type TabTitle = "classic" | "pantheon" | "history" | "teammates" | "finder"

export const RaidsWrapper = () => {
    const { destinyMembershipId, ready } = usePageProps<ProfileProps>()
    const { t } = useTranslations("profile-raids", profileRaids)

    const { data: membershipsData, isFetched: areMembershipsFetched } = useLinkedProfiles({
        membershipId: destinyMembershipId
    })

    // Memoized because the player queries re-render on every new array
    const membershipIds = useMemo(
        () => LinkedAccounts.historyIds(membershipsData?.profiles, destinyMembershipId),
        [membershipsData, destinyMembershipId]
    )

    const {
        players,
        notFound: playersNotFound,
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

    const { listedRaidIds, pantheonIds, getActivityDefinition } = useRaidHubManifest()
    const { t: tLinked } = useTranslations("profile", profileMessages)

    const includedPlatforms = [
        ...new Set(
            membershipsData?.profiles
                .filter(
                    p =>
                        p.membershipId !== destinyMembershipId &&
                        players.some(player => player.playerInfo.membershipId === p.membershipId)
                )
                .map(p => PLATFORM_NAMES[p.membershipType])
        )
    ].join(", ")

    const [storedRaidOrder, setStoredRaidOrder] = useState<readonly number[]>([])
    const [isReordering, setIsReordering] = useState(false)

    const [isCompact, setIsCompact] = useState(false)

    useEffect(() => {
        setStoredRaidOrder(AppearanceSettings.read().raidOrder)
        const syncCompact = () => setIsCompact(AppearanceSettings.read().profileCompact)
        syncCompact()
        window.addEventListener(APPEARANCE_CHANGED_EVENT, syncCompact)
        return () => window.removeEventListener(APPEARANCE_CHANGED_EVENT, syncCompact)
    }, [])

    const orderedRaidIds = useMemo(
        () => RaidOrder.apply(listedRaidIds, storedRaidOrder),
        [listedRaidIds, storedRaidOrder]
    )

    const saveRaidOrder = useCallback((order: readonly number[]) => {
        setStoredRaidOrder(order)
        AppearanceSettings.write(AppearanceSettings.withRaidOrder(AppearanceSettings.read(), order))
    }, [])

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
                    <section
                        className={
                            isCompact
                                ? "relative grid w-full grid-cols-1 items-start gap-3 sm:grid-cols-2 lg:grid-cols-4"
                                : "relative grid w-full grid-cols-[repeat(auto-fill,minmax(min(325px,100%),1fr))] items-start gap-4 max-md:grid-cols-[repeat(auto-fill,minmax(min(300px,100%),1fr))]"
                        }>
                        {orderedRaidIds.map((raidId, index) => {
                            const card = (
                                <RaidCardContext
                                    activities={activitiesByRaid?.get(raidId)}
                                    isLoadingActivities={
                                        isLoadingActivities || !areMembershipsFetched
                                    }
                                    raidId={raidId}>
                                    {isCompact ? (
                                        <RaidCompactCard />
                                    ) : (
                                        <RaidCard
                                            leaderboardEntry={
                                                leaderboardEntriesByRaid?.get(raidId) ?? null
                                            }
                                        />
                                    )}
                                </RaidCardContext>
                            )
                            if (!isReordering) return <Fragment key={raidId}>{card}</Fragment>
                            return (
                                <div key={raidId} className="grid gap-2">
                                    <RaidReorderBar
                                        name={getActivityDefinition(raidId)?.name ?? `${raidId}`}
                                        isFirst={index === 0}
                                        isLast={index === orderedRaidIds.length - 1}
                                        onMove={direction =>
                                            saveRaidOrder(
                                                RaidOrder.move(
                                                    listedRaidIds,
                                                    storedRaidOrder,
                                                    raidId,
                                                    direction
                                                )
                                            )
                                        }
                                    />
                                    {card}
                                </div>
                            )
                        })}
                    </section>
                )
            case "pantheon":
                return (
                    <PantheonLayout
                        instances={pantheonIds.map(
                            id => activitiesByRaid?.get(id) ?? new Collection()
                        )}
                        isLoading={isLoadingActivities || !areMembershipsFetched}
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
        isCompact,
        orderedRaidIds,
        isReordering,
        storedRaidOrder,
        saveRaidOrder,
        getActivityDefinition,
        listedRaidIds,
        pantheonIds,
        isLoadingActivities,
        areMembershipsFetched,
        activities,
        activitiesByRaid,
        leaderboardEntriesByRaid,
        gauntletRaceEntry,
        pantheonVersionFirstEntries,
        membershipIds
    ])

    const isLoadingMainData = !ready || isLoadingPlayers || isLoadingActivities

    return (
        <FilterContextProvider>
            <ProfileError
                code={
                    players.length === 0
                        ? (playerErrors.find((e): e is RaidHubError => e instanceof RaidHubError)
                              ?.errorCode ??
                          (playersNotFound.length > 0 ? "PlayerNotFoundError" : undefined))
                        : undefined
                }
            />
            <Tabs value={tab} onValueChange={value => setTab(value as TabTitle)} className="w-full">
                <div className="border-line flex flex-wrap items-end justify-between gap-x-6 gap-y-2 border-b">
                    <TabsList className="w-auto max-w-full justify-start overflow-x-auto overflow-y-hidden border-b-0">
                        <TabsTrigger value="classic">{t("tabs.classic")}</TabsTrigger>
                        <TabsTrigger value="pantheon">{t("tabs.pantheon")}</TabsTrigger>
                        <TabsTrigger value="history">{t("tabs.history")}</TabsTrigger>
                        <TabsTrigger value="teammates">{t("tabs.teammates")}</TabsTrigger>
                        <TabsTrigger value="finder">{t("tabs.finder")}</TabsTrigger>
                    </TabsList>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pb-2">
                        {tab === "classic" && (
                            <>
                                {storedRaidOrder.length > 0 && (
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => saveRaidOrder([])}>
                                        {t("toolbar.resetOrder")}
                                    </Button>
                                )}
                                <Button
                                    variant={isCompact ? "secondary" : "ghost"}
                                    size="sm"
                                    aria-pressed={isCompact}
                                    onClick={() =>
                                        AppearanceSettings.write({
                                            ...AppearanceSettings.read(),
                                            profileCompact: !isCompact
                                        })
                                    }>
                                    {t("toolbar.compact")}
                                </Button>
                                <Button
                                    variant={isReordering ? "secondary" : "ghost"}
                                    size="sm"
                                    aria-pressed={isReordering}
                                    onClick={() => setIsReordering(value => !value)}>
                                    {isReordering ? t("toolbar.done") : t("toolbar.reorder")}
                                </Button>
                            </>
                        )}
                        {(tab === "classic" || tab === "pantheon") && (
                            <>
                                <ToolbarItem label={t("toolbar.filter")}>
                                    <FilterSelect />
                                </ToolbarItem>
                            </>
                        )}
                        {tab !== "teammates" && (
                            <Button
                                variant="ghost"
                                size="icon"
                                aria-label={t("toolbar.refresh")}
                                title={t("toolbar.refresh")}
                                disabled={isLoadingMainData}
                                onClick={() => {
                                    refetchPlayers()
                                    refreshActivities()
                                }}>
                                <RefreshCw />
                            </Button>
                        )}
                    </div>
                </div>
                <TabsContent value={tab}>
                    {includedPlatforms &&
                        (tab === "classic" || tab === "pantheon" || tab === "history") && (
                            <p className="text-subtle mb-3 text-sm">
                                {tLinked("linkedAccount.included", {
                                    platforms: includedPlatforms
                                })}
                            </p>
                        )}
                    {TabView}
                </TabsContent>
            </Tabs>
        </FilterContextProvider>
    )
}

const ToolbarItem = ({ label, children }: { label: string; children: ReactNode }) => (
    <div className="flex items-center gap-2">
        <span className="text-subtle text-xs font-semibold tracking-wider uppercase">{label}</span>
        {children}
    </div>
)
