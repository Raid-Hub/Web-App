import { useQueryClient } from "@tanstack/react-query"
import { Check, TriangleAlert, X } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { useState } from "react"
import { toast } from "sonner"
import { useRaidHubManifest } from "~/components/providers/RaidHubManifestManager"
import { cn } from "~/lib/tw"
import type { InstancePlayerFlag, InstancePlayerStanding } from "~/services/raidhub/types"
import { type InstanceFlag, type RaidHubInstanceStandingResponse } from "~/services/raidhub/types"
import { useRaidHubUpdatePlayer } from "~/services/raidhub/useRaidHubUpdatePlayer"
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
import { bungieIconUrl, getBungieDisplayName } from "~/util/destiny"
import { secondsToHMS } from "~/util/presentation/formatting"
import { getRelativeTime } from "~/util/presentation/pastDates"
import { ReportPanelItemBox } from "../report-panel-item-box"

interface InstanceInfoTabProps {
    standing: RaidHubInstanceStandingResponse
}

export function InstanceInfoTab({ standing }: InstanceInfoTabProps) {
    const { getDefinitionFromHash } = useRaidHubManifest()
    const defs = getDefinitionFromHash(standing.instanceDetails.hash)

    return (
        <div className="flex flex-1 flex-col gap-4">
            <div className="flex flex-wrap gap-4">
                <ReportPanelItemBox className="min-w-72" title="Instance Details">
                    <div className="space-y-2 text-sm">
                        <div className="flex justify-start gap-2">
                            <span className="text-muted-foreground">Instance ID:</span>
                            <Link
                                className="text-hyperlink"
                                href={`/pgcr/${standing.instanceDetails.instanceId}`}
                                target="_blank">
                                {standing.instanceDetails.instanceId}
                            </Link>
                        </div>
                        <div className="flex justify-start gap-2">
                            <span className="text-muted-foreground">Date:</span>
                            <span>
                                {new Date(standing.instanceDetails.dateStarted).toLocaleString()}
                            </span>
                        </div>
                        <div className="flex justify-start gap-2">
                            <span className="text-muted-foreground">Activity:</span>
                            <span>
                                {defs?.activity?.name ?? "Unknown"}:{" "}
                                {defs?.version?.name ?? "Unknown"}
                                {", "}
                                {standing.instanceDetails.fresh ? "Fresh" : "Checkpoint"}
                            </span>
                            {standing.instanceDetails.completed ? (
                                <Check className="text-status-success size-4" />
                            ) : (
                                <X className="text-status-error size-4" />
                            )}
                        </div>
                        <div className="flex justify-start gap-2">
                            <span className="text-muted-foreground">Players:</span>
                            <span>{standing.instanceDetails.playerCount}</span>
                        </div>
                        <div className="flex justify-start gap-2">
                            <span className="text-muted-foreground">Duration:</span>
                            <span>{secondsToHMS(standing.instanceDetails.duration, false)}</span>
                        </div>
                    </div>
                </ReportPanelItemBox>

                <ReportPanelItemBox className="min-w-80" title="Instance Flags">
                    {standing.flags.length > 0 ? (
                        <div className="space-y-2">
                            {standing.flags.map((flag, idx) => (
                                <InstanceFlagArea key={idx} {...flag} />
                            ))}
                        </div>
                    ) : (
                        <p className="text-muted-foreground text-sm">
                            No flags detected for this instance
                        </p>
                    )}
                </ReportPanelItemBox>

                <ReportPanelItemBox
                    className="min-w-56 space-y-1 text-sm"
                    title="Blacklist Information">
                    <div className="flex justify-start gap-2">
                        <span className="text-muted-foreground">Blacklist Status:</span>
                        <span
                            className={cn(
                                "font-semibold",
                                standing.blacklist ? "text-status-error" : "text-status-success"
                            )}>
                            {standing.blacklist ? "Blacklisted" : "Not Blacklisted"}
                        </span>
                    </div>
                    {standing.blacklist && (
                        <>
                            <div className="flex justify-start gap-2">
                                <span className="text-muted-foreground">Report Source:</span>
                                <span className="flex-1">{standing.blacklist.reportSource}</span>
                            </div>
                            {standing.blacklist.cheatCheckVersion && (
                                <div className="flex justify-start gap-2">
                                    <span className="text-muted-foreground">
                                        CheatCheck Version:
                                    </span>
                                    <span className="flex-1">
                                        {standing.blacklist.cheatCheckVersion}
                                    </span>
                                </div>
                            )}
                            <div className="flex justify-start gap-2">
                                <span className="text-muted-foreground">Blacklist Reason:</span>
                                <span className="flex-1">{standing.blacklist.reason}</span>
                            </div>
                            <div className="flex justify-start gap-2">
                                <span className="text-muted-foreground">Date:</span>
                                <span className="flex-1">
                                    {new Date(standing.blacklist.createdAt).toLocaleString()}
                                </span>
                            </div>
                        </>
                    )}
                </ReportPanelItemBox>
            </div>

            {standing.players.map(player => (
                <PlayerBox
                    key={player.playerInfo.membershipId + standing.instanceDetails.instanceId}
                    player={player}
                    instanceId={standing.instanceDetails.instanceId}
                />
            ))}
        </div>
    )
}

function InstanceFlagArea(flag: InstanceFlag) {
    return (
        <div className="border-line space-y-1 border p-2 text-sm">
            <div className="flex justify-start gap-2">
                <span className="text-muted-foreground">Flagged At:</span>
                <span>{new Date(flag.flaggedAt).toLocaleString()}</span>
            </div>
            <div className="flex justify-start gap-2">
                <span className="text-muted-foreground">Cheat Probability:</span>
                <span
                    className={cn(
                        flag.cheatProbability > 0.4
                            ? "text-status-error"
                            : flag.cheatProbability > 0.15
                              ? "text-status-warning"
                              : "text-status-success"
                    )}>
                    {(flag.cheatProbability * 100).toFixed(2)}%
                </span>
            </div>
            <div className="flex justify-start gap-2">
                <span className="text-muted-foreground">Detection:</span>
                <span>{getCheatCheckReasonsFromBitmask(flag.cheatCheckBitmask).join(", ")}</span>
            </div>
            <div className="flex justify-start gap-2">
                <span className="text-muted-foreground">Check Cheat Version:</span>
                <span>{flag.cheatCheckVersion}</span>
            </div>
        </div>
    )
}

const cheatLevelStrings = {
    0: "None",
    1: "Suspicious",
    2: "Moderate",
    3: "Extreme",
    4: "Blacklisted"
}

function PlayerBox({ player, instanceId }: { player: InstancePlayerStanding; instanceId: string }) {
    const [selectedCheatLevel, setSelectedCheatLevel] = useState(player.playerInfo.cheatLevel)

    const queryClient = useQueryClient()
    const updatePlayer = useRaidHubUpdatePlayer(player.playerInfo.membershipId, {
        onSuccess: () => {
            toast.success("Player updated successfully", {
                description: `Player ${getBungieDisplayName(player.playerInfo)} updated`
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
            toast.error("Failed to update player", {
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
        <div className="border-line bg-panel flex flex-1 flex-col border">
            <div className="border-line flex-1 space-y-2 border-b p-4">
                <div className="flex flex-wrap items-center justify-start gap-x-4 gap-y-2">
                    <h3 className="flex shrink-0 items-center gap-2 text-base font-medium">
                        <Image
                            unoptimized
                            src={bungieIconUrl(player.playerInfo.iconPath)}
                            alt="icon"
                            width={24}
                            height={24}
                            className="size-6"
                        />
                        {getBungieDisplayName(player.playerInfo)}
                    </h3>
                    <Select
                        onValueChange={value =>
                            setSelectedCheatLevel(
                                parseInt(value, 10) as keyof typeof cheatLevelStrings
                            )
                        }
                        defaultValue={player.playerInfo.cheatLevel.toString()}>
                        <SelectTrigger
                            size="sm"
                            className={cn("px-2 py-1 text-xs", {
                                "text-status-error": selectedCheatLevel >= 3,
                                "text-raidhub": selectedCheatLevel == 2,
                                "text-status-warning": selectedCheatLevel == 1,
                                "text-status-success": selectedCheatLevel == 0
                            })}
                            chevronClassName={cn({
                                "text-status-error": selectedCheatLevel >= 3,
                                "text-raidhub": selectedCheatLevel == 2,
                                "text-status-warning": selectedCheatLevel == 1,
                                "text-status-success": selectedCheatLevel == 0
                            })}>
                            Cheat Level: {cheatLevelStrings[selectedCheatLevel]}
                        </SelectTrigger>
                        <SelectContent>
                            <SelectGroup>
                                <SelectLabel>Cheat Level</SelectLabel>
                                {Object.entries(cheatLevelStrings).map(([key, label]) => (
                                    <SelectItem key={key} value={key}>
                                        {label}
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
                            Save Cheat Level
                        </Button>
                    )}
                </div>
                <p className="flex items-center text-sm">
                    {player.completed ? (
                        <Check className="text-status-success mr-2 size-6" />
                    ) : (
                        <X className="text-status-error mr-2 size-6" />
                    )}
                    <Link
                        href={`/profile/${player.playerInfo.membershipId}`}
                        target="_blank"
                        className="text-hyperlink">
                        {player.playerInfo.membershipId}
                    </Link>{" "}
                    • {player.clears.toLocaleString()} clears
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
    return (
        <div>
            <h4 className="mb-2 text-sm font-medium">Flags in this Instance</h4>
            {flags.length > 0 ? (
                <div className="space-y-2">
                    {flags.map((flag, flagIndex) => (
                        <InstanceFlagArea key={flagIndex} {...flag} />
                    ))}
                </div>
            ) : (
                <p className="text-muted-foreground text-sm">No flags detected for this player</p>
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
    return (
        <div>
            <h4 className="mb-2 text-sm font-medium">Other Blacklisted Instances</h4>
            {instances.length > 0 ? (
                <div>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Instance ID</TableHead>
                                <TableHead>Date</TableHead>
                                <TableHead>Reason</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {instances.map((instance, instanceIndex) => (
                                <TableRow key={instanceIndex}>
                                    <TableCell>
                                        <Link
                                            className="text-hyperlink"
                                            href={`/pgcr/${instance.instanceId}`}
                                            target="_blank">
                                            {instance.instanceId}
                                        </Link>
                                    </TableCell>
                                    <TableCell>
                                        {new Date(instance.instanceDate).toLocaleDateString()}
                                    </TableCell>
                                    <TableCell>
                                        {instance.individualReason ?? instance.reason}
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </div>
            ) : (
                <p className="text-muted-foreground text-sm">
                    No other blacklisted instances for this player
                </p>
            )}
        </div>
    )
}

function PlayerOtherFlags({ flags }: { flags: readonly InstancePlayerFlag[] }) {
    return (
        <div>
            <h4 className="mb-2 text-sm font-medium">Other Recent Flags</h4>
            {flags.length > 0 ? (
                <div>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Instance ID</TableHead>
                                <TableHead>Date</TableHead>
                                <TableHead>Probability</TableHead>
                                <TableHead>Detection</TableHead>
                                <TableHead>Cheat Check Version</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {flags.map((flag, flagIndex) => (
                                <TableRow key={flagIndex}>
                                    <TableCell>
                                        <Link
                                            className="text-hyperlink"
                                            href={`/pgcr/${flag.instanceId}`}
                                            target="_blank">
                                            {flag.instanceId}
                                        </Link>
                                    </TableCell>
                                    <TableCell>
                                        {getRelativeTime(new Date(flag.flaggedAt))}
                                    </TableCell>
                                    <TableCell>
                                        <span
                                            className={cn(
                                                flag.cheatProbability > 0.7
                                                    ? "text-destructive font-bold"
                                                    : flag.cheatProbability > 0.4
                                                      ? "text-status-error"
                                                      : flag.cheatProbability > 0.15
                                                        ? "text-status-warning"
                                                        : "text-status-success"
                                            )}>
                                            {(flag.cheatProbability * 100).toFixed(2)}%
                                        </span>
                                    </TableCell>
                                    <TableCell>
                                        {getCheatCheckReasonsFromBitmask(
                                            flag.cheatCheckBitmask
                                        ).join(", ")}
                                    </TableCell>
                                    <TableCell>{flag.cheatCheckVersion}</TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </div>
            ) : (
                <p className="text-muted-foreground text-sm">
                    No other recent flags for this player
                </p>
            )}
        </div>
    )
}

const CheatFlags: Record<number, string> = {
    // 0: "Manual",
    // 1: "Leviathan",
    // 2: "Eater Of Worlds",
    // 3: "Spire Of Stars",
    // 4: "Last Wish",
    // 5: "Scourge Of The Past",
    // 6: "Crown Of Sorrow",
    // 7: "Garden Of Salvation",
    // 8: "Deep Stone Crypt",
    // 9: "Vault Of Glass",
    // 10: "Vow Of The Disciple",
    // 11: "Kings Fall",
    // 12: "Root Of Nightmares",
    // 13: "Crotas End",
    // 14: "Salvations Edge",
    // 15: "Raid 15",
    // 16: "Raid 16",
    // 17: "Raid 17",
    // 18: "Raid 18",
    // 19: "Raid 19",
    // 20: "Raid 20",
    // 21: "Raid 21",
    // 22: "Raid 22",
    // 23: "Raid 23",
    // 24: "Raid 24",
    // 25: "Raid 25",
    // 26: "Raid 26",
    // 27: "Raid 27",
    // 28: "Raid 28",
    // 29: "Raid 29",
    // 30: "Raid 30",
    // 31: "Raid 31",
    // 32: "Pantheon",
    33: "Bit 33",
    34: "Bit 34",
    35: "Bit 35",
    36: "Bit 36",
    37: "Bit 37",
    38: "Bit 38",
    39: "Bit 39",
    40: "Bit 40",
    41: "Bit 41",
    42: "Bit 42",
    43: "Bit 43",
    44: "Bit 44",
    45: "Bit 45",
    46: "Bit 46",
    47: "Bit 47",
    48: "Bit 48",
    49: "Bit 49",
    50: "Bit 50",
    51: "Bit 51",
    52: "Bit 52",
    53: "Solo",
    54: "Total Instance Kills",
    55: "Two Plus Cheaters",
    56: "Player Total Kills",
    57: "Player Weapon Diversity",
    58: "Player Super Kills",
    59: "Player Grenade Kills",
    60: "Too Fast",
    61: "Too Few Players Fresh",
    62: "Too Few Players Checkpoint"
}

function getCheatCheckReasonsFromBitmask(bitmask: string): string[] {
    const reasons: string[] = []
    const bitmaskNumber = BigInt(bitmask)
    for (let i = 0; i < 64; i++) {
        const flag = BigInt(1) << BigInt(i)
        if ((bitmaskNumber & flag) === flag) {
            const reason = CheatFlags[i]
            if (reason) {
                reasons.push(reason)
            }
        }
    }

    if (reasons.length === 0) {
        return ["Unspecified"]
    }

    return reasons
}
