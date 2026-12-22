"use client"

import { useQueryClient } from "@tanstack/react-query"
import { Search } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { useState, type FormEvent } from "react"
import { toast } from "sonner"
import { getCheatCheckReasonsFromBitmask } from "~/components/admin/reporting/tabs/cheat-flags"
import { useLocale } from "~/components/providers/LocaleManager"
import { bungieIconUrl, getBungieDisplayName } from "~/lib/destiny"
import {
    compactTimeSince,
    toCustomDateTimeString,
    toMediumDateString
} from "~/lib/presentation/dates"
import { cn } from "~/lib/tw"
import { RaidHubError } from "~/services/raidhub/RaidHubError"
import type { CheatLevel, RaidHubPlayerStandingResponse } from "~/services/raidhub/types"
import { playerStandingQueryKey, usePlayerStanding } from "~/services/raidhub/usePlayerStanding"
import { useRaidHubUpdatePlayer } from "~/services/raidhub/useRaidHubUpdatePlayer"
import { Alert } from "~/shad/alert"
import { Button } from "~/shad/button"
import { Card, CardContent, CardHeader, CardTitle } from "~/shad/card"
import { Input } from "~/shad/input"
import { PageHeader } from "~/shad/page-header"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "~/shad/select"
import { Skeleton } from "~/shad/skeleton"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "~/shad/table"

const cheatLevelStrings: Record<CheatLevel, string> = {
    0: "None",
    1: "Suspicious",
    2: "Moderate",
    3: "Extreme",
    4: "Blacklisted"
}

const cheatLevelColor: Record<CheatLevel, string> = {
    0: "text-status-success",
    1: "text-status-warning",
    2: "text-status-warning",
    3: "text-status-error",
    4: "text-status-error"
}

const membershipIdPattern = /^\d{1,19}$/

const probabilityColor = (probability: number) =>
    probability > 0.7
        ? "text-status-error"
        : probability > 0.4
          ? "text-status-warning"
          : "text-muted-foreground"

export function PlayerStandingDashboard() {
    const [searchInput, setSearchInput] = useState("")
    const [membershipId, setMembershipId] = useState<string | null>(null)
    const [inputError, setInputError] = useState<string | null>(null)

    const query = usePlayerStanding(membershipId)

    const handleSearch = (e: FormEvent) => {
        e.preventDefault()
        const trimmed = searchInput.trim()
        if (!membershipIdPattern.test(trimmed)) {
            setInputError("A membership ID is 1 to 19 digits.")
            return
        }
        setInputError(null)
        setMembershipId(trimmed)
    }

    return (
        <>
            <PageHeader
                label="Admin"
                title="Player Standing"
                description="Look up a player by membership ID to see their cheat level, recent flags and blacklisted instances."
            />

            <form onSubmit={handleSearch} className="mb-6 flex max-w-xl gap-2">
                <Input
                    inputMode="numeric"
                    aria-label="Membership ID"
                    aria-invalid={inputError !== null}
                    placeholder="Destiny membership ID"
                    value={searchInput}
                    onChange={e => setSearchInput(e.target.value)}
                />
                <Button type="submit" disabled={query.isFetching}>
                    <Search className="size-4" />
                    Search
                </Button>
            </form>

            {inputError && (
                <Alert variant="warning" className="mb-6">
                    {inputError}
                </Alert>
            )}

            {membershipId === null ? (
                <Alert>Enter a membership ID to see a player&apos;s standing.</Alert>
            ) : query.isError ? (
                <LookupError error={query.error} membershipId={membershipId} />
            ) : query.data ? (
                <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6">
                    <PlayerInfoCard key={membershipId} data={query.data} />
                    <RecentFlagsTable flags={query.data.recentFlags} />
                    <BlacklistedInstancesTable instances={query.data.blacklistedInstances} />
                </div>
            ) : (
                <StandingSkeleton />
            )}
        </>
    )
}

function LookupError({ error, membershipId }: { error: unknown; membershipId: string }) {
    if (error instanceof RaidHubError && error.errorCode === "PlayerNotFoundError") {
        return <Alert>No player with membership ID {membershipId} exists in RaidHub.</Alert>
    }
    return (
        <Alert variant="error">
            Could not load player {membershipId}:{" "}
            {error instanceof Error ? error.message : "unknown error"}
        </Alert>
    )
}

function StandingSkeleton() {
    return (
        <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6" aria-busy>
            <Skeleton className="h-28 w-full" />
            <Skeleton className="h-48 w-full" />
            <Skeleton className="h-24 w-full" />
        </div>
    )
}

function PlayerInfoCard({ data }: { data: RaidHubPlayerStandingResponse }) {
    const { locale } = useLocale()
    const { playerInfo } = data
    const [selected, setSelected] = useState<CheatLevel>(playerInfo.cheatLevel)
    const queryClient = useQueryClient()

    const updatePlayer = useRaidHubUpdatePlayer(playerInfo.membershipId, {
        onSuccess: (_message, { cheatLevel }) => {
            toast.success("Player updated successfully", {
                description: `${getBungieDisplayName(playerInfo)} is now ${cheatLevelStrings[cheatLevel]}`
            })
            queryClient.setQueryData<RaidHubPlayerStandingResponse>(
                playerStandingQueryKey(playerInfo.membershipId),
                old =>
                    old && {
                        ...old,
                        playerInfo: { ...old.playerInfo, cheatLevel }
                    }
            )
        },
        onError: error => {
            toast.error("Failed to update player", { description: error.message })
        }
    })

    return (
        <Card>
            <CardContent className="flex flex-wrap items-center gap-x-6 gap-y-4 p-4 md:p-4">
                <div className="flex min-w-0 items-center gap-3">
                    {playerInfo.iconPath && (
                        <Image
                            unoptimized
                            src={bungieIconUrl(playerInfo.iconPath)}
                            alt=""
                            width={48}
                            height={48}
                            className="size-12 rounded-full"
                        />
                    )}
                    <div className="min-w-0">
                        <h2 className="truncate text-lg font-semibold">
                            {getBungieDisplayName(playerInfo)}
                        </h2>
                        <Link
                            href={`/profile/${playerInfo.membershipId}`}
                            target="_blank"
                            className="text-hyperlink text-sm tabular-nums">
                            {playerInfo.membershipId}
                        </Link>
                    </div>
                </div>

                <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
                    <dt className="text-subtle">Last seen</dt>
                    <dd className="tabular-nums">
                        {toCustomDateTimeString(new Date(playerInfo.lastSeen), locale)}
                    </dd>
                    <dt className="text-subtle">Private profile</dt>
                    <dd>{playerInfo.isPrivate ? "Yes" : "No"}</dd>
                </dl>

                <div className="flex items-center gap-2 md:ml-auto">
                    <Select
                        value={String(selected)}
                        onValueChange={value => setSelected(Number(value) as CheatLevel)}
                        disabled={updatePlayer.isLoading}>
                        <SelectTrigger size="sm" aria-label="Cheat level" className="w-52">
                            <span className="text-subtle">Cheat level</span>
                            <SelectValue className={cheatLevelColor[selected]} />
                        </SelectTrigger>
                        <SelectContent>
                            {Object.entries(cheatLevelStrings).map(([level, label]) => (
                                <SelectItem key={level} value={level}>
                                    {label}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <Button
                        size="sm"
                        disabled={selected === playerInfo.cheatLevel || updatePlayer.isLoading}
                        onClick={() => updatePlayer.mutate({ cheatLevel: selected })}>
                        {updatePlayer.isLoading ? "Saving..." : "Save"}
                    </Button>
                </div>
            </CardContent>
        </Card>
    )
}

function RecentFlagsTable({ flags }: { flags: RaidHubPlayerStandingResponse["recentFlags"] }) {
    const { locale } = useLocale()
    return (
        <Card>
            <CardHeader>
                <CardTitle className="text-lg">Recent flags</CardTitle>
            </CardHeader>
            <CardContent>
                {flags.length === 0 ? (
                    <p className="text-muted-foreground text-sm">
                        No recent flags for this player.
                    </p>
                ) : (
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Instance</TableHead>
                                <TableHead>Instance date</TableHead>
                                <TableHead>Flagged</TableHead>
                                <TableHead numeric>Probability</TableHead>
                                <TableHead>Detection</TableHead>
                                <TableHead>Check version</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {flags.map(flag => (
                                <TableRow
                                    key={`${flag.instanceId}-${flag.cheatCheckVersion}-${flag.flaggedAt}`}>
                                    <TableCell className="tabular-nums">
                                        <Link
                                            className="text-hyperlink"
                                            href={`/pgcr/${flag.instanceId}`}
                                            target="_blank">
                                            {flag.instanceId}
                                        </Link>
                                    </TableCell>
                                    <TableCell className="tabular-nums">
                                        {toMediumDateString(new Date(flag.instanceDate), locale)}
                                    </TableCell>
                                    <TableCell className="tabular-nums">
                                        {compactTimeSince(new Date(flag.flaggedAt))}
                                    </TableCell>
                                    <TableCell
                                        numeric
                                        className={probabilityColor(flag.cheatProbability)}>
                                        {(flag.cheatProbability * 100).toFixed(2)}%
                                    </TableCell>
                                    <TableCell className="whitespace-normal">
                                        {getCheatCheckReasonsFromBitmask(
                                            flag.cheatCheckBitmask
                                        ).join(", ")}
                                    </TableCell>
                                    <TableCell>{flag.cheatCheckVersion}</TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                )}
            </CardContent>
        </Card>
    )
}

function BlacklistedInstancesTable({
    instances
}: {
    instances: RaidHubPlayerStandingResponse["blacklistedInstances"]
}) {
    const { locale } = useLocale()
    return (
        <Card>
            <CardHeader>
                <CardTitle className="text-lg">Blacklisted instances</CardTitle>
            </CardHeader>
            <CardContent>
                {instances.length === 0 ? (
                    <p className="text-muted-foreground text-sm">
                        No blacklisted instances for this player.
                    </p>
                ) : (
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Instance</TableHead>
                                <TableHead>Instance date</TableHead>
                                <TableHead>Reason</TableHead>
                                <TableHead>Player reason</TableHead>
                                <TableHead>Blacklisted</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {instances.map(instance => (
                                <TableRow key={instance.instanceId}>
                                    <TableCell className="tabular-nums">
                                        <Link
                                            className="text-hyperlink"
                                            href={`/pgcr/${instance.instanceId}`}
                                            target="_blank">
                                            {instance.instanceId}
                                        </Link>
                                    </TableCell>
                                    <TableCell className="tabular-nums">
                                        {toMediumDateString(
                                            new Date(instance.instanceDate),
                                            locale
                                        )}
                                    </TableCell>
                                    <TableCell className="whitespace-normal">
                                        {instance.reason}
                                    </TableCell>
                                    <TableCell
                                        className={cn(
                                            "whitespace-normal",
                                            !instance.individualReason && "text-subtle"
                                        )}>
                                        {instance.individualReason ?? "None"}
                                    </TableCell>
                                    <TableCell className="tabular-nums">
                                        {toMediumDateString(new Date(instance.createdAt), locale)}
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                )}
            </CardContent>
        </Card>
    )
}
