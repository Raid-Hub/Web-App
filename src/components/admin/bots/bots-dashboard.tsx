"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { AdminPlayerSearch } from "~/components/admin/player-search"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { getBungieDisplayName } from "~/lib/destiny"
import adminBots from "~/messages/en/admin-bots.json"
import { RaidHubError } from "~/services/raidhub/RaidHubError"
import type { RaidHubBotAccount } from "~/services/raidhub/types"
import {
    useBotAccount,
    useBotAccounts,
    useDecideBotAccount
} from "~/services/raidhub/useBotAccounts"
import { Alert } from "~/shad/alert"
import { Button } from "~/shad/button"
import { Card, CardContent } from "~/shad/card"
import { PageHeader } from "~/shad/page-header"
import { Skeleton } from "~/shad/skeleton"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "~/shad/table"

const statusKeys = {
    candidate: "statusCandidate",
    approved: "statusApproved",
    rejected: "statusRejected"
} as const

export function BotsDashboard({ membershipId = null }: { membershipId?: string | null }) {
    const { t } = useTranslations("admin-bots", adminBots)
    const router = useRouter()
    const selected = useBotAccount(membershipId)
    const registry = useBotAccounts()

    const loadError = (error: unknown) =>
        error instanceof RaidHubError && error.errorCode === "PlayerNotFoundError" ? (
            <Alert>{t("playerNotFound", { membershipId: membershipId ?? "" })}</Alert>
        ) : (
            <Alert variant="error">
                {t("loadError", {
                    message: error instanceof Error ? error.message : t("unknownError")
                })}
            </Alert>
        )

    return (
        <>
            <PageHeader label={t("pageLabel")} title={t("pageTitle")} />

            <AdminPlayerSearch
                label={t("searchLabel")}
                placeholder={t("searchPlaceholder")}
                submitLabel={t("search")}
                busy={selected.isFetching}
                onSelect={id => router.push(`/admin/bots/${id}`)}
            />

            <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6">
                {membershipId !== null &&
                    !selected.data?.status &&
                    (selected.isError ? (
                        loadError(selected.error)
                    ) : selected.data ? (
                        <Card>
                            <CardContent className="p-4 md:p-4">
                                <AccountsTable accounts={[selected.data]} />
                            </CardContent>
                        </Card>
                    ) : (
                        <Skeleton className="h-28 w-full" />
                    ))}

                {registry.isError ? (
                    loadError(registry.error)
                ) : registry.data ? (
                    registry.data.length === 0 ? (
                        <Alert>{t("empty")}</Alert>
                    ) : (
                        <Card>
                            <CardContent className="p-4 md:p-4">
                                <AccountsTable accounts={registry.data} />
                            </CardContent>
                        </Card>
                    )
                ) : (
                    <Skeleton className="h-48 w-full" />
                )}
            </div>
        </>
    )
}

function AccountsTable({ accounts }: { accounts: readonly RaidHubBotAccount[] }) {
    const { t } = useTranslations("admin-bots", adminBots)
    const decide = useDecideBotAccount({
        onSuccess: () => toast.success(t("toastUpdated")),
        onError: error => toast.error(t("toastUpdateFailed"), { description: error.message })
    })

    return (
        <Table>
            <TableHeader>
                <TableRow>
                    <TableHead>{t("headerPlayer")}</TableHead>
                    <TableHead>{t("headerStatus")}</TableHead>
                    <TableHead numeric>{t("headerRuns")}</TableHead>
                    <TableHead numeric>{t("headerCompletions")}</TableHead>
                    <TableHead numeric>{t("headerMedian")}</TableHead>
                    <TableHead numeric>{t("headerAffected")}</TableHead>
                    <TableHead />
                </TableRow>
            </TableHeader>
            <TableBody>
                {accounts.map(({ playerInfo, status, ...account }) => {
                    const set = (next: "approved" | "rejected") =>
                        decide.mutate({ membershipId: playerInfo.membershipId, status: next })
                    return (
                        <TableRow key={playerInfo.membershipId}>
                            <TableCell>
                                <Link
                                    className="text-hyperlink"
                                    href={`/profile/${playerInfo.membershipId}`}
                                    target="_blank">
                                    {getBungieDisplayName(playerInfo)}
                                </Link>
                            </TableCell>
                            <TableCell>{t(status ? statusKeys[status] : "statusNone")}</TableCell>
                            <TableCell numeric>{account.runs}</TableCell>
                            <TableCell numeric>{account.completions}</TableCell>
                            <TableCell numeric>
                                {account.medianSecondsPlayed === null
                                    ? t("none")
                                    : t("seconds", {
                                          seconds: Math.round(account.medianSecondsPlayed)
                                      })}
                            </TableCell>
                            <TableCell numeric>{account.affectedRuns}</TableCell>
                            <TableCell>
                                <div className="flex justify-end gap-2">
                                    {status === "approved" ? (
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            disabled={decide.isLoading}
                                            onClick={() => set("rejected")}>
                                            {t("remove")}
                                        </Button>
                                    ) : (
                                        <>
                                            <Button
                                                size="sm"
                                                disabled={decide.isLoading}
                                                onClick={() => set("approved")}>
                                                {t("approve")}
                                            </Button>
                                            {status !== "rejected" && (
                                                <Button
                                                    size="sm"
                                                    variant="outline"
                                                    disabled={decide.isLoading}
                                                    onClick={() => set("rejected")}>
                                                    {t("reject")}
                                                </Button>
                                            )}
                                        </>
                                    )}
                                </div>
                            </TableCell>
                        </TableRow>
                    )
                })}
            </TableBody>
        </Table>
    )
}
