"use client"

import { useQueryClient } from "@tanstack/react-query"
import { Search } from "lucide-react"
import Image from "next/image"
import { useState, type FormEvent } from "react"
import { toast } from "sonner"
import Link from "~/components/Link"
import { getCheatCheckReasonsFromBitmask } from "~/components/admin/reporting/tabs/cheat-flags"
import { useLocale } from "~/components/providers/LocaleManager"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { bungieIconUrl, getBungieDisplayName } from "~/lib/destiny"
import {
    compactTimeSince,
    toCustomDateTimeString,
    toMediumDateString
} from "~/lib/presentation/dates"
import { cn } from "~/lib/tw"
import adminPlayers from "~/messages/en/admin-players.json"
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

const cheatLevels = [0, 1, 2, 3, 4] as const satisfies readonly CheatLevel[]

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
    const { t } = useTranslations("admin-players", adminPlayers)
    const [searchInput, setSearchInput] = useState("")
    const [membershipId, setMembershipId] = useState<string | null>(null)
    const [inputError, setInputError] = useState(false)

    const query = usePlayerStanding(membershipId)

    const handleSearch = (e: FormEvent) => {
        e.preventDefault()
        const trimmed = searchInput.trim()
        if (!membershipIdPattern.test(trimmed)) {
            setInputError(true)
            return
        }
        setInputError(false)
        setMembershipId(trimmed)
    }

    return (
        <>
            <PageHeader
                label={t("pageLabel")}
                title={t("pageTitle")}
                description={t("pageDescription")}
            />

            <form onSubmit={handleSearch} className="mb-6 flex max-w-xl gap-2">
                <Input
                    inputMode="numeric"
                    aria-label={t("membershipIdLabel")}
                    aria-invalid={inputError}
                    placeholder={t("membershipIdPlaceholder")}
                    value={searchInput}
                    onChange={e => setSearchInput(e.target.value)}
                />
                <Button type="submit" disabled={query.isFetching}>
                    <Search className="size-4" />
                    {t("search")}
                </Button>
            </form>

            {inputError && (
                <Alert variant="warning" className="mb-6">
                    {t("membershipIdInvalid")}
                </Alert>
            )}

            {membershipId === null ? (
                <Alert>{t("enterMembershipId")}</Alert>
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
    const { t } = useTranslations("admin-players", adminPlayers)
    if (error instanceof RaidHubError && error.errorCode === "PlayerNotFoundError") {
        return <Alert>{t("playerNotFound", { membershipId })}</Alert>
    }
    return (
        <Alert variant="error">
            {t("loadError", {
                membershipId,
                message: error instanceof Error ? error.message : t("unknownError")
            })}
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
    const { t } = useTranslations("admin-players", adminPlayers)
    const { locale } = useLocale()
    const { playerInfo } = data
    const [selected, setSelected] = useState<CheatLevel>(playerInfo.cheatLevel)
    const queryClient = useQueryClient()

    const updatePlayer = useRaidHubUpdatePlayer(playerInfo.membershipId, {
        onSuccess: (_message, { cheatLevel }) => {
            toast.success(t("toastUpdated"), {
                description: t("toastUpdatedDescription", {
                    name: getBungieDisplayName(playerInfo),
                    level: t(`cheatLevel${cheatLevel}`)
                })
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
            toast.error(t("toastUpdateFailed"), { description: error.message })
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
                    <dt className="text-subtle">{t("lastSeen")}</dt>
                    <dd className="tabular-nums">
                        {toCustomDateTimeString(new Date(playerInfo.lastSeen), locale)}
                    </dd>
                    <dt className="text-subtle">{t("privateProfile")}</dt>
                    <dd>{playerInfo.isPrivate ? t("yes") : t("no")}</dd>
                </dl>

                <div className="flex items-center gap-2 md:ml-auto">
                    <Select
                        value={String(selected)}
                        onValueChange={value => setSelected(Number(value) as CheatLevel)}
                        disabled={updatePlayer.isLoading}>
                        <SelectTrigger size="sm" aria-label={t("cheatLevel")} className="w-52">
                            <span className="text-subtle">{t("cheatLevel")}</span>
                            <SelectValue className={cheatLevelColor[selected]} />
                        </SelectTrigger>
                        <SelectContent>
                            {cheatLevels.map(level => (
                                <SelectItem key={level} value={String(level)}>
                                    {t(`cheatLevel${level}`)}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <Button
                        size="sm"
                        disabled={selected === playerInfo.cheatLevel || updatePlayer.isLoading}
                        onClick={() => updatePlayer.mutate({ cheatLevel: selected })}>
                        {updatePlayer.isLoading ? t("saving") : t("save")}
                    </Button>
                </div>
            </CardContent>
        </Card>
    )
}

function RecentFlagsTable({ flags }: { flags: RaidHubPlayerStandingResponse["recentFlags"] }) {
    const { t } = useTranslations("admin-players", adminPlayers)
    const { locale } = useLocale()
    return (
        <Card>
            <CardHeader>
                <CardTitle className="text-lg">{t("recentFlags")}</CardTitle>
            </CardHeader>
            <CardContent>
                {flags.length === 0 ? (
                    <p className="text-muted-foreground text-sm">{t("noRecentFlags")}</p>
                ) : (
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>{t("headerInstance")}</TableHead>
                                <TableHead>{t("headerInstanceDate")}</TableHead>
                                <TableHead>{t("headerFlagged")}</TableHead>
                                <TableHead numeric>{t("headerProbability")}</TableHead>
                                <TableHead>{t("headerDetection")}</TableHead>
                                <TableHead>{t("headerCheckVersion")}</TableHead>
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
    const { t } = useTranslations("admin-players", adminPlayers)
    const { locale } = useLocale()
    return (
        <Card>
            <CardHeader>
                <CardTitle className="text-lg">{t("blacklistedInstances")}</CardTitle>
            </CardHeader>
            <CardContent>
                {instances.length === 0 ? (
                    <p className="text-muted-foreground text-sm">{t("noBlacklistedInstances")}</p>
                ) : (
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>{t("headerInstance")}</TableHead>
                                <TableHead>{t("headerInstanceDate")}</TableHead>
                                <TableHead>{t("headerReason")}</TableHead>
                                <TableHead>{t("headerPlayerReason")}</TableHead>
                                <TableHead>{t("headerBlacklisted")}</TableHead>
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
                                        {instance.individualReason ?? t("none")}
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
