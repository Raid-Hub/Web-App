import { useMemo } from "react"
import Link from "~/components/Link"
import { usePageProps } from "~/components/PageWrapper"
import { useRaidHubManifest } from "~/components/providers/RaidHubManifestManager"
import { useFormatLocale, useTranslations } from "~/components/providers/SiteLanguageProvider"
import { secondsToHMS, secondsToYDHMS } from "~/lib/presentation/formatting"
import { type ProfileProps } from "~/lib/profile/types"
import { cn } from "~/lib/tw"
import profileHeader from "~/messages/en/profile-header.json"
import { useRaidHubPlayer } from "~/services/raidhub/useRaidHubPlayers"

export const UserRanks = () => {
    const formatLocale = useFormatLocale()
    const { destinyMembershipId } = usePageProps<ProfileProps>()
    const playerQuery = useRaidHubPlayer(destinyMembershipId)
    const { t } = useTranslations("profile-header", profileHeader)

    return (
        playerQuery.data && (
            <div className="border-line grid grid-cols-5 gap-x-6 border-t pt-3 max-md:grid-cols-2 max-md:gap-y-3">
                <StatCard
                    title={t("ranks.wfrScore")}
                    leaderboardPath="world-first-rankings"
                    value={playerQuery.data.stats.global.contest.value.toFixed(3)}
                    rank={playerQuery.data.stats.global.contest.rank ?? -1}
                    percentile={playerQuery.data.stats.global.contest.percentile ?? 0}
                />
                <StatCard
                    title={t("ranks.fullClears")}
                    leaderboardPath="full-clears"
                    value={playerQuery.data.stats.global.freshClears.value.toLocaleString()}
                    rank={playerQuery.data.stats.global.freshClears.rank ?? -1}
                    percentile={playerQuery.data.stats.global.freshClears.percentile ?? 0}
                />
                {/* <StatCard
                    title="Clears"
                    value={playerQuery.data.stats.global.clears.value.toLocaleString()}
                    rank={playerQuery.data.stats.global.clears.rank}
                    percentile={0.985}
                /> */}

                <StatCard
                    title={t("ranks.speedRank")}
                    value={
                        playerQuery.data.stats.global.sumOfBest.value
                            ? secondsToHMS(
                                  playerQuery.data.stats.global.sumOfBest.value,
                                  true,
                                  formatLocale
                              )
                            : "--:--"
                    }
                    rank={playerQuery.data.stats.global.sumOfBest.rank ?? -1}
                    percentile={playerQuery.data.stats.global.sumOfBest.percentile ?? 0}
                />
                <StatCard
                    title={t("ranks.sherpas")}
                    leaderboardPath="sherpas"
                    value={playerQuery.data.stats.global.sherpas.value.toLocaleString()}
                    rank={playerQuery.data.stats.global.sherpas.rank ?? -1}
                    percentile={playerQuery.data.stats.global.sherpas.percentile ?? 0}
                />
                <StatCard
                    title={t("ranks.inRaidTime")}
                    leaderboardPath="in-raid-time"
                    value={secondsToYDHMS(
                        playerQuery.data.stats.global.totalTimePlayed.value,
                        3,
                        formatLocale
                    )}
                    rank={playerQuery.data.stats.global.totalTimePlayed.rank ?? -1}
                    percentile={playerQuery.data.stats.global.totalTimePlayed.percentile ?? 0}
                />
            </div>
        )
    )
}

const TIER_TEXT_COLORS: Record<string, string> = {
    "bg-pink-400/80": "text-pink-300",
    "bg-violet-500/80": "text-violet-300",
    "bg-sky-500/80": "text-sky-300",
    "bg-teal-500/80": "text-teal-300",
    "bg-yellow-500/80": "text-yellow-300",
    "bg-gray-500/80": "text-gray-300",
    "bg-orange-500/80": "text-orange-300",
    "bg-stone-500/80": "text-stone-300"
}

const StatCard = ({
    title,
    rank,
    value,
    percentile,
    leaderboardPath
}: {
    title?: string
    rank: number
    percentile: number
    value?: string
    leaderboardPath?: string
}) => {
    const { destinyMembershipId } = usePageProps<ProfileProps>()
    const { rankingTiers } = useRaidHubManifest()
    const { t, rich } = useTranslations("profile-header", profileHeader)
    const { tierName, tierColor } = useMemo(() => {
        if (rank == -1) {
            return { tierName: t("ranks.unranked"), tierColor: "bg-gray-500/80" }
        }

        if (rank <= 500)
            return {
                tierName: <span>{rich("ranks.rank", { rank: <b>#{rank}</b> })}</span>,
                tierColor: "bg-pink-400/80"
            }

        for (const split of rankingTiers) {
            if (percentile >= split.minPercentile) {
                return split
            }
        }

        return rankingTiers[rankingTiers.length - 1]
    }, [rank, percentile, rankingTiers, t, rich])

    const Comp = leaderboardPath ? Link : "div"
    return (
        <Comp
            className="group flex min-w-0 flex-col gap-0.5"
            href={`/leaderboards/individual/global/${leaderboardPath}?player=${destinyMembershipId}`}>
            <span className="text-subtle group-hover:text-foreground text-xs font-semibold tracking-wider uppercase transition-colors">
                {title}
            </span>
            <span className="flex flex-wrap items-baseline gap-x-2 text-sm tabular-nums">
                <span
                    className={cn(
                        "font-semibold",
                        TIER_TEXT_COLORS[tierColor] ?? "text-foreground"
                    )}>
                    {tierName}
                </span>
                <span className="text-muted-foreground">{value}</span>
            </span>
        </Comp>
    )
}
