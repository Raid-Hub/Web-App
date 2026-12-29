"use client"

import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { useItemDefinition } from "~/hooks/dexie"
import { usePGCRContext } from "~/hooks/pgcr/ClientStateManager"
import { bungieIconUrl, getBungieDisplayName } from "~/lib/destiny"
import { cn } from "~/lib/tw"
import players from "~/messages/en/pgcr-players.json"
import { type RaidHubInstancePlayerExtended } from "~/services/raidhub/types"
import { Avatar, AvatarFallback, AvatarImage } from "~/shad/avatar"

interface ColumnLeaderEntry {
    player: RaidHubInstancePlayerExtended
    value: string
    shareLabel?: string
    caption?: string
}

interface TeamSummaryColumn {
    label: string
    teamValue: string
    leaders: ColumnLeaderEntry[]
}

interface PGCRTeamSummaryProps {
    mvp?: RaidHubInstancePlayerExtended
    columns: TeamSummaryColumn[]
}

interface FirstClearBannerProps {
    players: RaidHubInstancePlayerExtended[]
}

export function PGCRTeamSummary({ mvp, columns }: PGCRTeamSummaryProps) {
    return (
        <div>
            <div className="overflow-x-auto">
                <div
                    className="divide-rule grid min-w-max divide-x"
                    style={{
                        gridTemplateColumns: `repeat(${columns.length}, minmax(7.5rem, 1fr))`
                    }}>
                    {columns.map(column => (
                        <SummaryColumn key={column.label} {...column} />
                    ))}
                </div>
            </div>

            {mvp && <MvpBanner player={mvp} />}
        </div>
    )
}

const EmblemAvatar = ({
    player,
    className
}: {
    player: RaidHubInstancePlayerExtended
    className: string
}) => {
    const emblemDefinition = useItemDefinition(player.characters[0].emblemHash ?? 0)
    const displayName = getBungieDisplayName(player.playerInfo, { excludeCode: true })

    return (
        <Avatar className={cn("shrink-0 rounded-sm", className)}>
            <AvatarImage
                src={
                    emblemDefinition
                        ? bungieIconUrl(emblemDefinition.displayProperties.icon)
                        : undefined
                }
                alt={displayName}
            />
            <AvatarFallback className="bg-raise rounded-sm text-xs">
                {displayName.charAt(0).toLocaleUpperCase()}
            </AvatarFallback>
        </Avatar>
    )
}

const MvpBanner = ({ player }: { player: RaidHubInstancePlayerExtended }) => {
    const { query } = usePGCRContext()
    const { t } = useTranslations("pgcr-players", players)
    const displayName = getBungieDisplayName(player.playerInfo, { excludeCode: true })

    return (
        <button
            type="button"
            onClick={() => query.set("player", player.playerInfo.membershipId)}
            className="group border-rule bg-tag-yellow/10 hover:bg-tag-yellow/15 flex w-full cursor-pointer items-center gap-3 border-t px-4 py-2 text-left transition-colors">
            <EmblemAvatar player={player} className="size-8" />
            <div className="min-w-0">
                <div className="text-tag-yellow text-xs font-semibold tracking-wider uppercase">
                    {t("badge.mvp")}
                </div>
                <div className="truncate text-sm font-medium">{displayName}</div>
            </div>
        </button>
    )
}

export const FirstClearBanner = ({ players: firstClears }: FirstClearBannerProps) => {
    const { query } = usePGCRContext()
    const { t } = useTranslations("pgcr-players", players)

    if (!firstClears.length) return null

    return (
        <div className="border-rule bg-tag-green/10 border-t px-4 py-2">
            <div
                className="text-tag-green text-xs font-semibold tracking-wider uppercase"
                title={t("badge.firstClearDescription")}>
                {t("badge.firstClear")}
            </div>
            <div className="flex flex-wrap gap-x-2 gap-y-1">
                {firstClears.map((player, index) => (
                    <span key={player.playerInfo.membershipId} className="flex max-w-full gap-x-2">
                        {index > 0 && (
                            <span aria-hidden className="text-subtle text-sm">
                                /
                            </span>
                        )}
                        <button
                            type="button"
                            onClick={() => query.set("player", player.playerInfo.membershipId)}
                            className="min-w-0 cursor-pointer truncate text-sm font-medium hover:underline">
                            {getBungieDisplayName(player.playerInfo, { excludeCode: true })}
                        </button>
                    </span>
                ))}
            </div>
        </div>
    )
}

const SummaryColumn = ({ label, teamValue, leaders }: TeamSummaryColumn) => (
    <div className="flex min-w-[7.5rem] flex-col">
        <div className="px-3 pt-3.5 pb-2">
            <div className="text-foreground/85 text-2xl font-medium tabular-nums">{teamValue}</div>
            <div className="text-subtle mt-0.5 text-xs font-semibold tracking-wider uppercase">
                {label}
            </div>
        </div>
        <div className="flex flex-1 flex-col pb-2">
            {leaders.map((leader, index) => (
                <ColumnLeader
                    key={`${leader.player.playerInfo.membershipId}-${leader.caption ?? index}`}
                    {...leader}
                    bordered={index > 0}
                />
            ))}
        </div>
    </div>
)

const ColumnLeader = ({
    player,
    value,
    shareLabel,
    caption,
    bordered
}: ColumnLeaderEntry & { bordered?: boolean }) => {
    const { query } = usePGCRContext()
    const displayName = getBungieDisplayName(player.playerInfo, { excludeCode: true })

    return (
        <button
            type="button"
            onClick={() => query.set("player", player.playerInfo.membershipId)}
            className={cn(
                "hover:bg-raise/60 flex cursor-pointer flex-col gap-1 px-3 py-1.5 text-left transition-colors",
                bordered && "border-rule border-t"
            )}>
            <span className="flex min-w-0 items-center gap-1.5">
                <EmblemAvatar player={player} className="size-5" />
                <span className="text-muted-foreground min-w-0 truncate text-sm">
                    {displayName}
                </span>
            </span>
            <span className="text-subtle text-xs tabular-nums">
                <span className="text-foreground/85 font-medium">{value}</span>
                {caption && ` ${caption}`}
                {shareLabel && ` / ${shareLabel}`}
            </span>
        </button>
    )
}
