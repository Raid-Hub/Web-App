"use client"

import { type ClanBannerSource, type GroupMember, type GroupResponse } from "bungie-net-core/models"
import { useMemo } from "react"
import { ClanMember, type ClanMemberProps } from "~/app/clan/ClanMember"
import { StatBox } from "~/app/clan/StatBox"
import { ClanBannerComponent } from "~/components/clan/ClanBanner"
import { ClanVisitedRecorder } from "~/components/clan/ClanVisitedRecorder"
import { useLocale } from "~/components/providers/LocaleManager"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { useLocalStorage } from "~/hooks/util/useLocalStorage"
import { resolveClanBanner } from "~/lib/destiny/ClanBanner"
import { fixClanName } from "~/lib/destiny/fixClanName"
import { decodeHtmlEntities, formattedNumber, secondsToYDHMS } from "~/lib/presentation/formatting"
import { urlHighlight } from "~/lib/presentation/urlHighlight"
import clanMessages from "~/messages/en/clan.json"
import { useClan, useMembersOfGroup } from "~/services/bungie/hooks"
import { type RaidHubClanMemberStats, type RaidHubPlayerInfo } from "~/services/raidhub/types"
import { useClanStats } from "~/services/raidhub/useClanStats"
import { Alert } from "~/shad/alert"
import { PageHeader } from "~/shad/page-header"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "~/shad/select"

/**
 * @deprecated
 */
export function ClanComponent(props: {
    groupId: string
    clan: GroupResponse | null
    bannerDefinitions: ClanBannerSource
}) {
    const { locale } = useLocale()
    const { t } = useTranslations("clan", clanMessages)
    const {
        data: clan,
        isLoading,
        isError,
        error
    } = useClan(
        { groupId: props.groupId },
        {
            staleTime: 5 * 60000,
            initialData: props.clan ?? undefined
        }
    )
    const clanStatsQuery = useClanStats(props.groupId, {
        staleTime: 5 * 60000,
        refetchOnWindowFocus: true
    })
    const clanMembersQueries = useMembersOfGroup(
        { groupId: props.groupId, pages: 2 },
        {
            select: result => result.results
        }
    )
    const allClanMembers = clanMembersQueries.flatMap(q => q.data ?? [])
    const clanBannerMembersError = clanMembersQueries.find(q => q.isError)?.error ?? null
    const isLoadingClanMembers =
        clanMembersQueries.some(q => q.isLoading) || clanStatsQuery.isLoading

    const [sortKey, setSortKey] = useLocalStorage<ClanMemberProps["statKey"]>(
        "clan-page-sort-key",
        "lastSeen"
    )

    const sortFn = useMemo<
        <
            T extends {
                bungie: GroupMember
                raidhub: RaidHubPlayerInfo | null
                stats: RaidHubClanMemberStats | null
            }
        >(
            a: T,
            b: T
        ) => number
    >(() => {
        switch (sortKey) {
            case "joinDate":
                return (m1, m2) =>
                    new Date(m1.bungie.joinDate).getTime() - new Date(m2.bungie.joinDate).getTime()
            case "lastSeen":
                return (m1, m2) =>
                    +m1.bungie.isOnline ^ +m2.bungie.isOnline
                        ? m1.bungie.isOnline
                            ? -1
                            : 1
                        : new Date(m2.raidhub?.lastSeen ?? 0).getTime() -
                          new Date(m1.raidhub?.lastSeen ?? 0).getTime()

            default:
                return (m1, m2) => (m2.stats?.[sortKey] ?? 0) - (m1.stats?.[sortKey] ?? 0)
        }
    }, [sortKey])

    const clanMembersWithStats = useMemo(() => {
        return allClanMembers
            .map(member => {
                const raidhubInfo = clanStatsQuery.data?.members.find(
                    mem =>
                        mem.playerInfo &&
                        mem.playerInfo.membershipId === member.destinyUserInfo.membershipId
                )
                return {
                    bungie: member,
                    raidhub: raidhubInfo?.playerInfo ?? null,
                    stats: raidhubInfo?.stats ?? null
                }
            })
            .sort(sortFn)
    }, [allClanMembers, clanStatsQuery.data?.members, sortFn])

    const clanName = useMemo(() => decodeHtmlEntities(fixClanName(clan?.detail.name ?? "")), [clan])
    const clanCallsign = useMemo(
        () => decodeHtmlEntities(fixClanName(clan?.detail.clanInfo.clanCallsign ?? "")),
        [clan]
    )
    const clanMotto = useMemo(
        () => decodeHtmlEntities(fixClanName(clan?.detail.motto ?? "")),
        [clan]
    )
    const bannerData = useMemo(
        () =>
            clan
                ? resolveClanBanner(clan.detail.clanInfo.clanBannerData, props.bannerDefinitions)
                : null,
        [clan, props.bannerDefinitions]
    )

    if (isLoading) return null

    if (isError) {
        return <Alert variant="error">{String(error)}</Alert>
    }

    if (!clan || !bannerData) return null

    const aggStats = clanStatsQuery.data?.aggregateStats.stats
    const aggRanks = clanStatsQuery.data?.aggregateStats.ranks
    const clanLevelProgression = clan?.detail.clanInfo.d2ClanProgressions[584850370]

    return (
        <div>
            <ClanVisitedRecorder banner={bannerData} />
            <PageHeader
                label={t("label")}
                title={
                    <>
                        {clanName}{" "}
                        <span className="text-muted-foreground font-normal">{`[${clanCallsign}]`}</span>
                    </>
                }
                description={clanMotto}
            />
            <section className="flex flex-row flex-wrap gap-6">
                <div className="relative flex [flex-basis:150px] items-start justify-center max-sm:hidden">
                    <ClanBannerComponent
                        id={"lg" + clan.detail.groupId}
                        bannerData={bannerData}
                        sx={14}
                    />
                </div>
                <div className="[&_a]:text-hyperlink min-w-[min(100%,350px)] flex-[2] whitespace-pre-line">
                    <div className="grid grid-cols-2 gap-x-6 gap-y-3 md:grid-cols-3 xl:grid-cols-4">
                        {aggStats && (
                            <>
                                <StatBox
                                    label={t("stat.wfrScore")}
                                    primaryValue={formattedNumber(
                                        aggStats.weightedContestScore,
                                        locale,
                                        3
                                    )}
                                    secondaryValue={formattedNumber(
                                        aggStats.totalContestScore,
                                        locale,
                                        3
                                    )}
                                    aggLabel={t("stat.total")}
                                    rank={aggRanks?.weightedContestScoreRank}
                                />
                                <StatBox
                                    label={t("stat.fullClears")}
                                    primaryValue={formattedNumber(aggStats.freshClears, locale, 0)}
                                    secondaryValue={formattedNumber(
                                        aggStats.averageFreshClears,
                                        locale,
                                        0
                                    )}
                                    aggLabel={t("stat.average")}
                                    rank={aggRanks?.freshClearsRank}
                                />
                                <StatBox
                                    label={t("stat.clears")}
                                    primaryValue={formattedNumber(aggStats.clears, locale, 0)}
                                    secondaryValue={formattedNumber(
                                        aggStats.averageClears,
                                        locale,
                                        0
                                    )}
                                    aggLabel={t("stat.average")}
                                    rank={aggRanks?.clearsRank}
                                />
                                <StatBox
                                    label={t("stat.sherpas")}
                                    primaryValue={formattedNumber(aggStats.sherpas, locale, 0)}
                                    secondaryValue={formattedNumber(
                                        aggStats.averageSherpas,
                                        locale,
                                        0
                                    )}
                                    aggLabel={t("stat.average")}
                                    rank={aggRanks?.sherpasRank}
                                />
                                <StatBox
                                    label={t("stat.timeInRaids")}
                                    primaryValue={secondsToYDHMS(aggStats.timePlayedSeconds, 3)}
                                    secondaryValue={secondsToYDHMS(
                                        aggStats.averageTimePlayedSeconds,
                                        2
                                    )}
                                    aggLabel={t("stat.average")}
                                    rank={aggRanks?.timePlayedSecondsRank}
                                />
                            </>
                        )}
                        <StatBox
                            label={t("stat.founded")}
                            primaryValue={new Date(clan.detail.creationDate).toLocaleDateString(
                                locale
                            )}
                            secondaryValue={t("stat.ageDays", {
                                count: Math.floor(
                                    (Date.now() - new Date(clan.detail.creationDate).getTime()) /
                                        86400000
                                )
                            })}
                            aggLabel={t("stat.age")}
                        />
                        {clanLevelProgression && (
                            <StatBox
                                label={t("stat.level")}
                                primaryValue={formattedNumber(
                                    clanLevelProgression.level,
                                    locale,
                                    0
                                )}
                                secondaryValue={
                                    clanLevelProgression.level !== clanLevelProgression.levelCap
                                        ? formattedNumber(
                                              (100 * clanLevelProgression.progressToNextLevel) /
                                                  clanLevelProgression.nextLevelAt,
                                              locale,
                                              2
                                          ) + "%"
                                        : undefined
                                }
                                aggLabel={
                                    clanLevelProgression.level === clanLevelProgression.levelCap
                                        ? t("stat.maxLevel")
                                        : t("stat.toNextLevel")
                                }
                            />
                        )}
                    </div>
                    <p className="text-muted-foreground mt-4 text-sm">
                        {urlHighlight(clan.detail.about)}
                    </p>
                </div>
            </section>

            {!isLoadingClanMembers && (
                <section className="mt-6">
                    <div className="border-line mb-4 flex flex-wrap items-center justify-between gap-4 border-y py-2">
                        <h2 key={"title"} className="text-lg font-semibold">
                            {t("members.title", {
                                count:
                                    isLoadingClanMembers || clanBannerMembersError
                                        ? "?"
                                        : allClanMembers.length
                            })}
                        </h2>
                        <div className="flex items-center gap-3">
                            <label
                                htmlFor="clan-member-sort"
                                className="text-subtle text-xs font-semibold tracking-wider uppercase">
                                {t("members.sortBy")}
                            </label>
                            <Select
                                value={sortKey}
                                onValueChange={value => {
                                    setSortKey(value as ClanMemberProps["statKey"])
                                }}>
                                <SelectTrigger id="clan-member-sort" size="sm" className="w-40">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="lastSeen">{t("sort.lastSeen")}</SelectItem>
                                    <SelectItem value="joinDate">{t("sort.joinDate")}</SelectItem>
                                    <SelectItem value="contestScore">
                                        {t("sort.contestScore")}
                                    </SelectItem>
                                    <SelectItem value="freshClears">
                                        {t("sort.freshClears")}
                                    </SelectItem>
                                    <SelectItem value="clears">{t("sort.clears")}</SelectItem>
                                    <SelectItem value="sherpas">{t("sort.sherpas")}</SelectItem>
                                    <SelectItem value="totalTimePlayedSeconds">
                                        {t("sort.totalTimePlayedSeconds")}
                                    </SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                    {clanBannerMembersError && (
                        <Alert variant="error" className="mb-4">
                            {clanBannerMembersError.message}
                        </Alert>
                    )}
                    <div className="grid grid-cols-[repeat(auto-fill,minmax(var(--min),1fr))] gap-x-6 [--min:250px]">
                        {clanMembersWithStats.map(member => (
                            <ClanMember
                                key={member.bungie.destinyUserInfo.membershipId}
                                statKey={sortKey}
                                {...member}
                            />
                        ))}
                    </div>
                </section>
            )}
        </div>
    )
}
