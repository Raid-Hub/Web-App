"use client"

import { Collection } from "@discordjs/collection"
import { CheckCircle, ChevronLeft, ChevronRight, LinkIcon, X } from "lucide-react"
import Link from "next/link"
import { useCallback, useEffect, useMemo } from "react"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { useItemDefinition } from "~/hooks/dexie"
import { usePGCRContext } from "~/hooks/pgcr/ClientStateManager"
import { useGetCharacterClass } from "~/hooks/pgcr/useCharacterClass"
import { bungieBannerEmblemUrl, bungieIconUrl, getBungieDisplayName } from "~/lib/destiny"
import { round } from "~/lib/math"
import { shouldIgnoreKeyboardShortcut } from "~/lib/navigation/shortcuts"
import {
    formatKdRelativeToAveragePercentage,
    formatTeamSharePercentage,
    getActivityParticipationPercentage
} from "~/lib/pgcr/formatting"
import { teamPlayers } from "~/lib/pgcr/roster"
import { secondsToHMS } from "~/lib/presentation/formatting"
import { cn } from "~/lib/tw"
import common from "~/messages/en/common.json"
import panel from "~/messages/en/pgcr-player-panel.json"
import { type RaidHubInstancePlayerExtended } from "~/services/raidhub/types"
import { Avatar, AvatarFallback, AvatarImage } from "~/shad/avatar"
import { Button } from "~/shad/button"
import { Card } from "~/shad/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "~/shad/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "~/shad/tabs"
import { WeaponTable } from "./pgcr-weapons"
import { PlayerBadge } from "./player-badge"
import { PlayerLoadoutLink } from "./player-loadout-link"

interface PlayerDetailsPanelProps {
    player: RaidHubInstancePlayerExtended
    onClose: () => void
}

type StatCell = {
    label: string
    value: string
    detail?: string
    tooltip?: string
}

const StatTable = ({ stats }: { stats: StatCell[] }) => {
    const { t } = useTranslations("pgcr-player-panel", panel)
    return (
        <Table>
            <TableHeader>
                <TableRow>
                    <TableHead>{t("stats.stat")}</TableHead>
                    <TableHead numeric>{t("stats.value")}</TableHead>
                    <TableHead numeric>
                        <span className="sr-only">{t("stats.detail")}</span>
                    </TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {stats.map(stat => (
                    <TableRow key={stat.label} title={stat.tooltip}>
                        <TableCell className="text-muted-foreground py-2">{stat.label}</TableCell>
                        <TableCell numeric className="py-2">
                            {stat.value}
                        </TableCell>
                        <TableCell numeric className="text-subtle py-2">
                            {stat.detail}
                        </TableCell>
                    </TableRow>
                ))}
            </TableBody>
        </Table>
    )
}

export const PlayerDetailsPanelWrapper = () => {
    const {
        data,
        query: { validatedSearchParams, tx }
    } = usePGCRContext()
    const selectedPlayer = validatedSearchParams.get("player")
    const team = teamPlayers(data.players)
    const selectedPlayerData =
        team.find(player => player.playerInfo.membershipId === selectedPlayer) ?? team[0]

    const exitPlayerPanel = () => {
        tx(({ remove }) => {
            remove("character")
            remove("player")
        })
    }

    return (
        <div
            className={cn(
                "bg-background/80 fixed inset-0 top-auto bottom-0 z-50 transition-opacity duration-200 lg:top-0 lg:flex lg:items-center lg:justify-center",
                selectedPlayer ? "opacity-100" : "pointer-events-none opacity-0"
            )}
            onClick={e => {
                if (e.target === e.currentTarget) exitPlayerPanel()
            }}>
            <Card className="relative mx-auto max-h-[88vh] w-full gap-0 overflow-hidden lg:max-h-[80vh] lg:max-w-3xl">
                <PlayerDetailsPanel player={selectedPlayerData} onClose={() => exitPlayerPanel()} />
            </Card>
        </div>
    )
}

const PlayerDetailsPanel = ({ player, onClose }: PlayerDetailsPanelProps) => {
    const {
        data,
        mvp,
        playerStatsMerged,
        weaponsMap,
        scores,
        query: { validatedSearchParams, get, set, tx, remove }
    } = usePGCRContext()
    const { t } = useTranslations("pgcr-player-panel", panel)
    const { t: tCommon } = useTranslations("common", common)

    const playerIds = Array.from(scores.keys())
    const playerIndex = playerIds.indexOf(player.playerInfo.membershipId)
    const previousPlayerId = playerIds[playerIndex - 1]
    const nextPlayerId = playerIds[playerIndex + 1]

    const selectPlayer = useCallback(
        (membershipId: string) =>
            tx(({ set, remove }) => {
                set("player", membershipId)
                remove("character")
            }),
        [tx]
    )

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (!get("player")) return

            if (e.key === "Escape") {
                tx(({ remove }) => {
                    remove("player")
                    remove("character")
                })
                return
            }

            if (
                e.defaultPrevented ||
                e.metaKey ||
                e.ctrlKey ||
                e.altKey ||
                e.shiftKey ||
                shouldIgnoreKeyboardShortcut(e) ||
                (e.target instanceof Element &&
                    e.target.closest(
                        '[role="tablist"], [role="dialog"], [role="menu"], [role="listbox"], [role="radiogroup"]'
                    ))
            ) {
                return
            }

            const targetId =
                e.key === "ArrowLeft" || e.key === "ArrowUp"
                    ? previousPlayerId
                    : e.key === "ArrowRight" || e.key === "ArrowDown"
                      ? nextPlayerId
                      : undefined
            if (!targetId) return

            e.preventDefault()
            selectPlayer(targetId)
        }

        window.addEventListener("keydown", handleKeyDown)
        return () => window.removeEventListener("keydown", handleKeyDown)
    }, [get, tx, previousPlayerId, nextPlayerId, selectPlayer])

    const selectedCharacter = validatedSearchParams.get("character")
    const activeCharacter = selectedCharacter
        ? player.characters.find(c => c.characterId === selectedCharacter)
        : null
    const selectedStats = activeCharacter ?? playerStatsMerged.get(player.playerInfo.membershipId)!

    const teamTotals = useMemo(() => {
        const totals = {
            kills: 0,
            deaths: 0,
            assists: 0,
            meleeKills: 0,
            grenadeKills: 0,
            superKills: 0,
            precisionKills: 0
        }

        playerStatsMerged.forEach(stats => {
            totals.kills += stats.kills
            totals.deaths += stats.deaths
            totals.assists += stats.assists
            totals.meleeKills += stats.meleeKills
            totals.grenadeKills += stats.grenadeKills
            totals.superKills += stats.superKills
            totals.precisionKills += stats.precisionKills
        })

        return totals
    }, [playerStatsMerged])

    const activityPercentage = getActivityParticipationPercentage(
        selectedStats.timePlayedSeconds,
        data.duration
    )
    const timePlayed = Math.min(selectedStats.timePlayedSeconds, data.duration)
    const kdRatio = round(selectedStats.kills / Math.max(selectedStats.deaths, 1), 2)
    const riisScore = scores.get(player.playerInfo.membershipId)?.score
    const killSharePct =
        teamTotals.kills > 0
            ? (((selectedStats.kills + selectedStats.assists) / teamTotals.kills) * 100).toFixed(1)
            : null
    const precisionRate =
        selectedStats.kills > 0
            ? ((selectedStats.precisionKills / selectedStats.kills) * 100).toFixed(0)
            : null

    const bungieName = getBungieDisplayName(player.playerInfo).split("#")
    const displayName = bungieName[0]
    const bungieNumbers = bungieName[1] ?? ""
    const emblemDefinition = useItemDefinition(player.characters[0].emblemHash ?? 0)
    const getCharacterIcon = useGetCharacterClass()

    const primaryStats: StatCell[] = [
        {
            label: t("stat.time"),
            value: secondsToHMS(timePlayed, false),
            detail: activityPercentage != null ? `${activityPercentage}%` : undefined,
            tooltip:
                activityPercentage != null
                    ? t("stat.presentFor", { percent: activityPercentage })
                    : undefined
        },
        {
            label: t("stat.kd"),
            value: kdRatio.toLocaleString(),
            detail:
                selectedStats.kills + selectedStats.deaths > 0
                    ? (formatKdRelativeToAveragePercentage(kdRatio, playerStatsMerged.values()) ??
                      undefined)
                    : undefined
        },
        {
            label: t("stat.kills"),
            value: selectedStats.kills.toLocaleString(),
            detail: formatTeamSharePercentage(selectedStats.kills, teamTotals.kills) ?? undefined
        },
        {
            label: t("stat.deaths"),
            value: selectedStats.deaths.toLocaleString(),
            detail: formatTeamSharePercentage(selectedStats.deaths, teamTotals.deaths) ?? undefined
        },
        {
            label: t("stat.assists"),
            value: selectedStats.assists.toLocaleString(),
            detail:
                formatTeamSharePercentage(selectedStats.assists, teamTotals.assists) ?? undefined
        },
        {
            label: t("stat.riis"),
            value: riisScore?.toFixed(1) ?? "0.0",
            tooltip: t("stat.riisTooltip")
        }
    ]

    const secondaryStats: StatCell[] = [
        {
            label: t("stat.killShare"),
            value: killSharePct != null ? `${killSharePct}%` : "—",
            tooltip: t("stat.killShareTooltip")
        },
        {
            label: t("stat.precision"),
            value: precisionRate != null ? `${precisionRate}%` : "—",
            detail:
                selectedStats.precisionKills > 0
                    ? t("stat.precisionKills", {
                          count: selectedStats.precisionKills.toLocaleString()
                      })
                    : undefined
        },
        {
            label: t("stat.meleeKills"),
            value: selectedStats.meleeKills.toLocaleString(),
            detail:
                formatTeamSharePercentage(selectedStats.meleeKills, teamTotals.meleeKills) ??
                undefined
        },
        {
            label: t("stat.grenadeKills"),
            value: selectedStats.grenadeKills.toLocaleString(),
            detail:
                formatTeamSharePercentage(selectedStats.grenadeKills, teamTotals.grenadeKills) ??
                undefined
        },
        {
            label: t("stat.superKills"),
            value: selectedStats.superKills.toLocaleString(),
            detail:
                formatTeamSharePercentage(selectedStats.superKills, teamTotals.superKills) ??
                undefined
        }
    ]

    const { kineticWeapons, energyWeapons, powerWeapons } = useMemo(() => {
        const weaponStats = new Collection<
            number,
            {
                kills: number
                precisionKills: number
                users: Set<string>
            }
        >()

        const characters = activeCharacter ? [activeCharacter] : player.characters
        characters.forEach(character => {
            character.weapons.forEach(weapon => {
                const hash = weapon.canonicalWeaponHash
                const prev = weaponStats.get(hash)
                weaponStats.set(hash, {
                    kills: (prev?.kills ?? 0) + weapon.kills,
                    precisionKills: (prev?.precisionKills ?? 0) + weapon.precisionKills,
                    users: new Set([player.playerInfo.membershipId])
                })
            })
        })

        weaponStats.sort((a, b) => b.kills - a.kills)

        const byBucket = (bucketHash: number) =>
            weaponStats.filter(
                (_, key) => weaponsMap.get(key)?.inventory?.bucketTypeHash === bucketHash
            )

        return {
            kineticWeapons: byBucket(1498876634),
            energyWeapons: byBucket(2465295065),
            powerWeapons: byBucket(953998645)
        }
    }, [activeCharacter, player, weaponsMap])

    const sortedCharacters = player.characters.toSorted((c1, c2) => {
        if (!c1.completed !== c2.completed) {
            return c1.completed ? -1 : 1
        }
        if (c1.timePlayedSeconds !== c2.timePlayedSeconds) {
            return c2.timePlayedSeconds - c1.timePlayedSeconds
        }
        return c2.kills - c1.kills
    })

    return (
        <Tabs
            value={selectedCharacter ?? "all"}
            onValueChange={value =>
                value === "all" ? remove("character") : set("character", value)
            }
            className="max-h-[88vh] min-h-0 gap-0 lg:max-h-[80vh]">
            <div className="border-line relative shrink-0 overflow-hidden border-b">
                {emblemDefinition && (
                    <div
                        className="absolute inset-0 bg-[left_10%_center] opacity-15"
                        style={{
                            backgroundImage: `url(${bungieBannerEmblemUrl(emblemDefinition)})`
                        }}
                    />
                )}
                <div className="from-card via-card/95 to-card/80 absolute inset-0 bg-gradient-to-r" />
                <div className="relative z-10 p-4">
                    <Button variant="ghost" size="sm" className="-ml-2" onClick={onClose}>
                        <ChevronLeft className="size-4" />
                        {t("backToActivity")}
                    </Button>
                    <div className="mt-3 flex items-start gap-3">
                        <Avatar className="size-10">
                            <AvatarImage
                                src={bungieIconUrl(emblemDefinition?.displayProperties.icon)}
                                alt={displayName}
                            />
                            <AvatarFallback className="bg-raise text-xs">
                                {displayName.charAt(0)}
                            </AvatarFallback>
                        </Avatar>
                        <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5">
                                <h2 className="truncate text-lg font-semibold">
                                    {displayName}
                                    {bungieNumbers && (
                                        <span className="text-muted-foreground text-sm font-normal">
                                            {` #${bungieNumbers}`}
                                        </span>
                                    )}
                                </h2>
                                {get("player") && (
                                    <PlayerLoadoutLink
                                        membershipId={player.playerInfo.membershipId}
                                        instanceId={data.instanceId}
                                    />
                                )}
                            </div>
                            <Button variant="outline" size="sm" className="mt-2 h-7" asChild>
                                <Link href={`/profile/${player.playerInfo.membershipId}`}>
                                    <LinkIcon className="size-3.5" />
                                    {t("viewProfile")}
                                </Link>
                            </Button>
                            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
                                {mvp === player.playerInfo.membershipId && (
                                    <PlayerBadge variant="mvp" />
                                )}
                                {player.sherpas > 0 && (
                                    <PlayerBadge
                                        variant="sherpa"
                                        titleOverride={t("sherpaCount", { count: player.sherpas })}
                                    />
                                )}
                                {player.isFirstClear && <PlayerBadge variant="firstClear" />}
                                {data.completed && !player.completed && (
                                    <PlayerBadge variant="dnf" />
                                )}
                                {player.characters.length === 1 && (
                                    <span className="text-subtle text-xs">
                                        {getCharacterIcon(player.characters[0].classHash)[1]}
                                    </span>
                                )}
                            </div>
                        </div>
                        <div className="flex shrink-0 items-center gap-0.5">
                            <Button
                                variant="ghost"
                                size="icon"
                                title={t("previousTitle")}
                                aria-label={t("previous")}
                                className="size-7"
                                disabled={!previousPlayerId}
                                onClick={() => previousPlayerId && selectPlayer(previousPlayerId)}>
                                <ChevronLeft className="size-5" />
                            </Button>
                            <span className="text-subtle text-xs tabular-nums">
                                {t("position", { index: playerIndex + 1, total: playerIds.length })}
                            </span>
                            <Button
                                variant="ghost"
                                size="icon"
                                title={t("nextTitle")}
                                aria-label={t("next")}
                                className="size-7"
                                disabled={!nextPlayerId}
                                onClick={() => nextPlayerId && selectPlayer(nextPlayerId)}>
                                <ChevronRight className="size-5" />
                            </Button>
                        </div>
                        <Button
                            variant="ghost"
                            size="icon"
                            aria-label={tCommon("close")}
                            className="size-7 shrink-0"
                            onClick={onClose}>
                            <X className="size-5" />
                        </Button>
                    </div>
                </div>
            </div>

            {player.characters.length > 1 && (
                <TabsList className="shrink-0 overflow-x-auto px-4 pt-3">
                    <TabsTrigger value="all">{t("allCharacters")}</TabsTrigger>
                    {sortedCharacters.map(({ characterId, classHash, completed }) => {
                        const [CharacterIcon, characterName] = getCharacterIcon(classHash)
                        return (
                            <TabsTrigger key={characterId} value={characterId}>
                                <CharacterIcon className="size-4" />
                                <span className="hidden sm:inline">{characterName}</span>
                                {completed && (
                                    <CheckCircle className="text-status-success size-3" />
                                )}
                            </TabsTrigger>
                        )
                    })}
                </TabsList>
            )}

            <TabsContent
                value={selectedCharacter ?? "all"}
                className="min-h-0 flex-1 space-y-6 overflow-y-auto p-4">
                <div className="grid items-start gap-6 md:grid-cols-2">
                    <StatTable stats={primaryStats} />
                    <StatTable stats={secondaryStats} />
                </div>

                <WeaponTable
                    compact
                    kineticWeapons={kineticWeapons}
                    energyWeapons={energyWeapons}
                    powerWeapons={powerWeapons}
                    stats={selectedStats}
                    showUsers={false}
                />
            </TabsContent>
        </Tabs>
    )
}
