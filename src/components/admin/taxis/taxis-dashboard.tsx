"use client"

import Image from "next/image"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import Link from "~/components/Link"
import { AdminPlayerSearch } from "~/components/admin/player-search"
import { useLocale } from "~/components/providers/LocaleManager"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { bungieIconUrl, getBungieDisplayName } from "~/lib/destiny"
import { formattedTimeSince } from "~/lib/presentation/dates"
import adminTaxis from "~/messages/en/admin-taxis.json"
import { RaidHubError } from "~/services/raidhub/RaidHubError"
import type { RaidHubTaxiAccount } from "~/services/raidhub/types"
import {
    useDecideTaxiAccount,
    useDeleteTaxiAccount,
    useTaxiAccount,
    useTaxiAccounts
} from "~/services/raidhub/useTaxiAccounts"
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

export function TaxisDashboard({ membershipId = null }: { membershipId?: string | null }) {
    const { t } = useTranslations("admin-taxis", adminTaxis)
    const router = useRouter()
    const selected = useTaxiAccount(membershipId)
    const registry = useTaxiAccounts()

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
                busy={selected.isFetching}
                onSelect={id => router.push(`/admin/taxis/${id}`)}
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

function AccountsTable({ accounts }: { accounts: readonly RaidHubTaxiAccount[] }) {
    const { t } = useTranslations("admin-taxis", adminTaxis)
    const toasts = {
        onSuccess: () => toast.success(t("toastUpdated")),
        onError: (error: Error) =>
            toast.error(t("toastUpdateFailed"), { description: error.message })
    }
    const decide = useDecideTaxiAccount(toasts)
    const remove = useDeleteTaxiAccount(toasts)
    const busy = decide.isLoading || remove.isLoading
    const { locale } = useLocale()

    return (
        <Table>
            <TableHeader>
                <TableRow>
                    <TableHead>{t("headerPlayer")}</TableHead>
                    <TableHead>{t("headerStatus")}</TableHead>
                    <TableHead numeric className="whitespace-normal">
                        {t("headerRuns")}
                    </TableHead>
                    <TableHead numeric className="whitespace-normal">
                        {t("headerCompletions")}
                    </TableHead>
                    <TableHead numeric className="whitespace-normal">
                        {t("headerMedian")}
                    </TableHead>
                    <TableHead numeric className="whitespace-normal">
                        {t("headerAffected")}
                    </TableHead>
                    <TableHead>{t("headerLastSeen")}</TableHead>
                    <TableHead />
                </TableRow>
            </TableHeader>
            <TableBody>
                {accounts.map(({ playerInfo, status, decidedAt, recountedAt, ...account }) => {
                    // A rejection keeps its row until the recount has restored its past runs.
                    const deletable =
                        status === "candidate" ||
                        (status === "rejected" &&
                            !!recountedAt &&
                            !!decidedAt &&
                            new Date(recountedAt) >= new Date(decidedAt))
                    const set = (next: "approved" | "rejected") =>
                        decide.mutate({ membershipId: playerInfo.membershipId, status: next })
                    return (
                        <TableRow key={playerInfo.membershipId}>
                            <TableCell>
                                <Link
                                    className="text-hyperlink flex items-center gap-2"
                                    href={`/profile/${playerInfo.membershipId}`}
                                    target="_blank">
                                    {playerInfo.iconPath && (
                                        <Image
                                            unoptimized
                                            src={bungieIconUrl(playerInfo.iconPath)}
                                            alt=""
                                            width={32}
                                            height={32}
                                            className="size-8 max-w-none shrink-0 rounded-full"
                                        />
                                    )}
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
                            <TableCell className="whitespace-nowrap">
                                {formattedTimeSince(new Date(playerInfo.lastSeen), locale)}
                            </TableCell>
                            <TableCell>
                                <div className="flex justify-end gap-2">
                                    {status === "approved" ? (
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            disabled={busy}
                                            onClick={() => set("rejected")}>
                                            {t("remove")}
                                        </Button>
                                    ) : (
                                        <>
                                            <Button
                                                size="sm"
                                                disabled={busy}
                                                onClick={() => set("approved")}>
                                                {t("approve")}
                                            </Button>
                                            {status !== "rejected" && (
                                                <Button
                                                    size="sm"
                                                    variant="outline"
                                                    disabled={busy}
                                                    onClick={() => set("rejected")}>
                                                    {t("reject")}
                                                </Button>
                                            )}
                                        </>
                                    )}
                                    {(status === "candidate" || status === "rejected") && (
                                        <Button
                                            size="sm"
                                            variant="destructive"
                                            disabled={busy || !deletable}
                                            onClick={() => remove.mutate(playerInfo.membershipId)}>
                                            {t("delete")}
                                        </Button>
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
