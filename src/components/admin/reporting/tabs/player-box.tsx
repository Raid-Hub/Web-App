import { useQueryClient } from "@tanstack/react-query"
import { Check, TriangleAlert, X } from "lucide-react"
import Image from "next/image"
import { useState } from "react"
import { toast } from "sonner"
import Link from "~/components/Link"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { bungieIconUrl, getBungieDisplayName } from "~/lib/destiny"
import { compactTimeSince } from "~/lib/presentation/dates"
import { cn } from "~/lib/tw"
import adminReporting from "~/messages/en/admin-reporting.json"
import type { InstancePlayerFlag, InstancePlayerStanding } from "~/services/raidhub/types"
import { type RaidHubInstanceStandingResponse } from "~/services/raidhub/types"
import { useRaidHubUpdatePlayer } from "~/services/raidhub/useRaidHubUpdatePlayer"
import { Badge } from "~/shad/badge"
import { Button } from "~/shad/button"
import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectLabel,
    SelectTrigger
} from "~/shad/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "~/shad/table"
import { getCheatCheckReasonsFromBitmask } from "./cheat-flags"
import { InstanceFlagArea } from "./instance-flag-area"

const cheatLevels = [0, 1, 2, 3, 4] as const

export function PlayerBox({
    player,
    instanceId
}: {
    player: InstancePlayerStanding
    instanceId: string
}) {
    const { t } = useTranslations("admin-reporting", adminReporting)
    const [selectedCheatLevel, setSelectedCheatLevel] = useState(player.playerInfo.cheatLevel)

    const queryClient = useQueryClient()
    const updatePlayer = useRaidHubUpdatePlayer(player.playerInfo.membershipId, {
        onSuccess: () => {
            toast.success(t("toastPlayerUpdated"), {
                description: t("toastPlayerUpdatedDescription", {
                    name: getBungieDisplayName(player.playerInfo)
                })
            })
            queryClient.setQueryData<RaidHubInstanceStandingResponse>(
                ["raidhub", "reports", instanceId],
                old => {
                    if (!old) return old
                    return {
                        ...old,
                        players: old.players.map(p =>
                            p.playerInfo.membershipId === player.playerInfo.membershipId
                                ? {
                                      ...p,
                                      playerInfo: {
                                          ...p.playerInfo,
                                          cheatLevel: selectedCheatLevel
                                      }
                                  }
                                : p
                        )
                    }
                }
            )
        },
        onError: error => {
            toast.error(t("toastPlayerUpdateFailed"), {
                description: error.message
            })
        }
    })

    const handleSave = () => {
        updatePlayer.mutate({
            cheatLevel: selectedCheatLevel
        })
    }

    return (
        <div className="flex flex-1 flex-col rounded-sm border border-white/10 bg-black/40">
            <div className="flex-1 space-y-2 border-b border-white/10 p-4">
                <div className="flex flex-wrap items-center justify-start gap-x-4 gap-y-2">
                    <h3 className="flex shrink-0 items-center gap-2 text-base font-medium">
                        <Image
                            unoptimized
                            src={bungieIconUrl(player.playerInfo.iconPath)}
                            alt={t("iconAlt")}
                            width={24}
                            height={24}
                            className="h-6 w-6 rounded-sm"
                        />
                        {getBungieDisplayName(player.playerInfo)}
                    </h3>
                    {player.playerInfo.isPrivate && (
                        <Badge variant="orange">{t("privateProfile")}</Badge>
                    )}
                    <Select
                        onValueChange={value =>
                            setSelectedCheatLevel(
                                parseInt(value, 10) as (typeof cheatLevels)[number]
                            )
                        }
                        defaultValue={player.playerInfo.cheatLevel.toString()}>
                        <SelectTrigger
                            size="sm"
                            className={cn("rounded-sm px-2 py-1 text-xs", {
                                "border-red-400/30 bg-red-900/20 text-red-400":
                                    selectedCheatLevel >= 3,
                                "border-orange-400/30 bg-orange-800/20 text-orange-500":
                                    selectedCheatLevel == 2,
                                "border-yellow-400/30 bg-yellow-900/20 text-yellow-400":
                                    selectedCheatLevel == 1,
                                "border-green-400/30 bg-green-900/20 text-green-400":
                                    selectedCheatLevel == 0
                            })}
                            chevronClassName={cn({
                                "text-red-400": selectedCheatLevel >= 3,
                                "text-orange-400": selectedCheatLevel == 2,
                                "text-yellow-400": selectedCheatLevel == 1,
                                "text-green-400": selectedCheatLevel == 0
                            })}>
                            {t("cheatLevelTrigger", {
                                level: t(`cheatLevel${selectedCheatLevel}`)
                            })}
                        </SelectTrigger>
                        <SelectContent>
                            <SelectGroup>
                                <SelectLabel>{t("cheatLevel")}</SelectLabel>
                                {cheatLevels.map(level => (
                                    <SelectItem key={level} value={String(level)}>
                                        {t(`cheatLevel${level}`)}
                                    </SelectItem>
                                ))}
                            </SelectGroup>
                        </SelectContent>
                    </Select>

                    {selectedCheatLevel !== player.playerInfo.cheatLevel && (
                        <Button
                            size="sm"
                            onClick={handleSave}
                            className="h-8 text-sm"
                            disabled={updatePlayer.isLoading}>
                            <TriangleAlert className="size-4" />
                            {t("saveCheatLevel")}
                        </Button>
                    )}
                </div>
                <p className="text-primary/90 flex items-center text-sm">
                    {player.completed ? (
                        <Check className="mr-2 size-6 text-green-400" />
                    ) : (
                        <X className="mr-2 size-6 text-red-400" />
                    )}
                    <Link
                        href={`/profile/${player.playerInfo.membershipId}`}
                        target="_blank"
                        className="text-hyperlink">
                        {player.playerInfo.membershipId}
                    </Link>{" "}
                    {t("playerClears", { count: player.clears })}
                </p>
            </div>

            <div className="flex-1 space-y-4 p-4">
                <CurrentFlag flags={player.flags} />
                <PlayerBlacklistedInstances instances={player.blacklistedInstances} />
                <PlayerOtherFlags flags={player.otherRecentFlags} />
            </div>
        </div>
    )
}

function CurrentFlag({ flags }: { flags: readonly InstancePlayerFlag[] }) {
    const { t } = useTranslations("admin-reporting", adminReporting)
    return (
        <div>
            <h4 className="mb-2 text-sm font-medium">{t("flagsInInstance")}</h4>
            {flags.length > 0 ? (
                <div className="space-y-2">
                    {flags.map((flag, flagIndex) => (
                        <InstanceFlagArea key={flagIndex} {...flag} />
                    ))}
                </div>
            ) : (
                <p className="text-sm text-white/60">{t("noPlayerFlags")}</p>
            )}
        </div>
    )
}

function PlayerBlacklistedInstances({
    instances
}: {
    instances: readonly {
        readonly instanceId: string
        readonly instanceDate: string
        readonly reason: string
        readonly individualReason: string | null
        readonly createdAt: string
    }[]
}) {
    const { t } = useTranslations("admin-reporting", adminReporting)
    return (
        <div>
            <h4 className="mb-2 text-sm font-medium">{t("otherBlacklisted")}</h4>
            {instances.length > 0 ? (
                <div className="overflow-hidden rounded-sm bg-black/20">
                    <Table>
                        <TableHeader>
                            <TableRow className="border-white/10">
                                <TableHead className="text-white/60">
                                    {t("headerInstanceId")}
                                </TableHead>
                                <TableHead className="text-white/60">{t("headerDate")}</TableHead>
                                <TableHead className="text-white/60">{t("headerReason")}</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {instances.map((instance, instanceIndex) => (
                                <TableRow key={instanceIndex} className="border-white/10">
                                    <TableCell className="text-sm">
                                        <Link
                                            className="text-hyperlink"
                                            href={`/pgcr/${instance.instanceId}`}
                                            target="_blank">
                                            {instance.instanceId}
                                        </Link>
                                    </TableCell>
                                    <TableCell className="text-sm">
                                        {new Date(instance.instanceDate).toLocaleDateString()}
                                    </TableCell>
                                    <TableCell className="text-sm">
                                        {instance.individualReason ?? instance.reason}
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </div>
            ) : (
                <p className="text-sm text-white/60">{t("noOtherBlacklisted")}</p>
            )}
        </div>
    )
}

function PlayerOtherFlags({ flags }: { flags: readonly InstancePlayerFlag[] }) {
    const { t, language } = useTranslations("admin-reporting", adminReporting)
    return (
        <div>
            <h4 className="mb-2 text-sm font-medium">{t("otherRecentFlags")}</h4>
            {flags.length > 0 ? (
                <div className="overflow-hidden rounded-sm bg-black/20">
                    <Table>
                        <TableHeader>
                            <TableRow className="border-white/10">
                                <TableHead className="text-white/60">
                                    {t("headerInstanceId")}
                                </TableHead>
                                <TableHead className="text-white/60">{t("headerDate")}</TableHead>
                                <TableHead className="text-white/60">
                                    {t("headerProbability")}
                                </TableHead>
                                <TableHead className="text-white/60">
                                    {t("headerDetection")}
                                </TableHead>
                                <TableHead className="text-white/60">
                                    {t("headerCheatCheckVersion")}
                                </TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {flags.map((flag, flagIndex) => (
                                <TableRow key={flagIndex} className="border-white/10">
                                    <TableCell className="text-sm">
                                        <Link
                                            className="text-hyperlink"
                                            href={`/pgcr/${flag.instanceId}`}
                                            target="_blank">
                                            {flag.instanceId}
                                        </Link>
                                    </TableCell>
                                    <TableCell className="text-sm">
                                        {compactTimeSince(new Date(flag.flaggedAt), language)}
                                    </TableCell>
                                    <TableCell className="text-sm">
                                        <span
                                            className={cn(
                                                flag.cheatProbability > 0.7
                                                    ? "text-red-600"
                                                    : flag.cheatProbability > 0.4
                                                      ? "text-red-400"
                                                      : flag.cheatProbability > 0.15
                                                        ? "text-yellow-400"
                                                        : "text-green-400"
                                            )}>
                                            {(flag.cheatProbability * 100).toFixed(2)}%
                                        </span>
                                    </TableCell>
                                    <TableCell className="text-sm">
                                        {getCheatCheckReasonsFromBitmask(
                                            flag.cheatCheckBitmask
                                        ).join(", ")}
                                    </TableCell>
                                    <TableCell className="text-sm">
                                        {flag.cheatCheckVersion}
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </div>
            ) : (
                <p className="text-sm text-white/60">{t("noOtherRecentFlags")}</p>
            )}
        </div>
    )
}
