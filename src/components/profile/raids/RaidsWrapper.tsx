"use client"

import { Collection } from "@discordjs/collection"
import { RefreshCw } from "lucide-react"
import { Fragment, useCallback, useEffect, useMemo, useState } from "react"
import { usePageProps } from "~/components/PageWrapper"
import { ProfileError } from "~/components/profile/ProfileError"
import { useRaidHubManifest } from "~/components/providers/RaidHubManifestManager"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { useSession } from "~/hooks/app/useSession"
import { useLocalStorage } from "~/hooks/util/useLocalStorage"
import { useQueryParams } from "~/hooks/util/useQueryParams"
import { LinkedAccounts } from "~/lib/profile/LinkedAccounts"
import { SharedHistory } from "~/lib/profile/SharedHistory"
import { SherpaRank } from "~/lib/profile/SherpaRank"
import { RaidOrder } from "~/lib/profile/raidOrder"
import { type ProfileProps } from "~/lib/profile/types"
import { APPEARANCE_CHANGED_EVENT, AppearanceSettings } from "~/lib/storage/appearanceSettings"
import profileRaids from "~/messages/en/profile-raids.json"
import { useLinkedProfiles } from "~/services/bungie/hooks"
import { useWeeklyRaidClears } from "~/services/bungie/hooks/useWeeklyRaidClears"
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
import { DotActivityFilterMenu } from "./DotActivityFilterControls"
import { FilterContextProvider } from "./FilterContext"
import { PantheonLayout } from "./PantheonLayout"
import { RaidCardContext } from "./RaidCardContext"
import { RaidReorderBar } from "./RaidReorderBar"
import { Teammates } from "./Teammates"
import RaidCard from "./card/RaidCard"
import { RaidCompactCard } from "./card/RaidCompactCard"
import { InstanceFinder } from "./finder/InstanceFinder"
import { ActivityHeatMap } from "./heatmap/ActivityHeatMap"
import { TogetherView } from "./together/TogetherView"

type TabTitle = "classic" | "pantheon" | "history" | "heatmap" | "teammates" | "finder" | "together"

export const RaidsWrapper = () => {
    const { destinyMembershipId, destinyMembershipType, ready } = usePageProps<ProfileProps>()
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
        historyStatus,
        refresh: refreshActivities
    } = useRaidHubActivities(membershipIds)

    const { listedRaidIds, pantheonIds, getActivityDefinition } = useRaidHubManifest()
    const { weeklyClears, refresh: refreshWeeklyClears } = useWeeklyRaidClears(
        { destinyMembershipId, destinyMembershipType },
        ready
    )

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

    const session = useSession()
    // Until the session loads the viewer may be the owner, so the Finder stands in
    const searchTabs =
        session.status === "loading"
            ? { finder: true, together: false }
            : SharedHistory.tabs(
                  session.data
                      ? {
                            membershipIds: session.data.user.profiles.map(
                                p => p.destinyMembershipId
                            ),
                            isAdmin: session.data.user.role === "ADMIN"
                        }
                      : null,
                  destinyMembershipId
              )

    const requestedTab = validatedSearchParams.get("tab") ?? tabLocal
    const tab =
        requestedTab === "finder" && !searchTabs.finder
            ? "together"
            : requestedTab === "together" && !searchTabs.together
              ? "finder"
              : requestedTab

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
                                    weeklyClears={weeklyClears?.get(raidId) ?? null}
                                    raidId={raidId}>
                                    {isCompact ? (
                                        <RaidCompactCard />
                                    ) : (
                                        <RaidCard
                                            sherpaRank={SherpaRank.best(players, raidId)}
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
            case "heatmap":
                return <ActivityHeatMap activities={activities} historyStatus={historyStatus} />
            case "teammates":
                return <Teammates />
            case "finder":
                return <InstanceFinder />
            case "together":
                return (
                    <TogetherView
                        membershipIds={membershipIds}
                        areMembershipsFetched={areMembershipsFetched}
                        raidOrder={orderedRaidIds}
                    />
                )
            default:
                return null
        }
    }, [
        players,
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
        historyStatus,
        areMembershipsFetched,
        activities,
        activitiesByRaid,
        weeklyClears,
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
                <div className="border-line relative flex flex-wrap items-end justify-between gap-x-6 gap-y-2 border-b">
                    {/* Phones get a grid, so no tab hides past the edge of a scrolling row */}
                    <TabsList className="max-sm:*:data-[state=active]:bg-raise w-auto max-w-full justify-start overflow-x-auto overflow-y-hidden border-b-0 max-sm:grid max-sm:w-full max-sm:grid-cols-3 max-sm:gap-1 max-sm:overflow-visible max-sm:*:mb-0 max-sm:*:justify-center max-sm:*:py-2.5">
                        <TabsTrigger value="classic">{t("tabs.classic")}</TabsTrigger>
                        <TabsTrigger value="pantheon">{t("tabs.pantheon")}</TabsTrigger>
                        <TabsTrigger value="history">{t("tabs.history")}</TabsTrigger>
                        <TabsTrigger value="heatmap">{t("tabs.heatMap")}</TabsTrigger>
                        <TabsTrigger value="teammates">{t("tabs.teammates")}</TabsTrigger>
                        {searchTabs.together && (
                            <TabsTrigger value="together">{t("tabs.together")}</TabsTrigger>
                        )}
                        {searchTabs.finder && (
                            <TabsTrigger value="finder">{t("tabs.finder")}</TabsTrigger>
                        )}
                    </TabsList>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pb-2 max-sm:w-full max-sm:justify-end">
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
                        {(tab === "classic" ||
                            tab === "pantheon" ||
                            tab === "history" ||
                            tab === "together") && <DotActivityFilterMenu />}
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
                                    refreshWeeklyClears()
                                }}>
                                <RefreshCw />
                            </Button>
                        )}
                    </div>
                </div>
                <TabsContent value={tab}>{TabView}</TabsContent>
            </Tabs>
        </FilterContextProvider>
    )
}
