"use client"

import { useQueryClient } from "@tanstack/react-query"
import {
    ArrowDown,
    ChevronLeft,
    ChevronRight,
    ChevronsLeft,
    ChevronsUpDown,
    RefreshCw
} from "lucide-react"
import { useCallback, useState } from "react"
import Link from "~/components/Link"
import { ClanBannerComponent } from "~/components/clan/ClanBanner"
import { useLocale } from "~/components/providers/LocaleManager"
import { useFormatLocale, useTranslations } from "~/components/providers/SiteLanguageProvider"
import { formattedNumber, secondsToYDHMS } from "~/lib/presentation/formatting"
import { cn } from "~/lib/tw"
import clans from "~/messages/en/clans.json"
import { type ClanStatsColumns } from "~/services/raidhub/types"
import { useClanStatsLeaderboard } from "~/services/raidhub/useClanStatsLeaderboard"
import { Alert } from "~/shad/alert"
import { Button } from "~/shad/button"
import { PageHeader } from "~/shad/page-header"
import { Skeleton } from "~/shad/skeleton"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "~/shad/table"
import { ClanSearch } from "./ClanSearch"

type THParams = {
    title: string
    setSortColumn: () => void
    isActive: boolean
    width?: string
}

const ROWS_PER_PAGE = 50

export const ClanLeaderboards = () => {
    const formatLocale = useFormatLocale()
    const { locale } = useLocale()
    const { t } = useTranslations("clans", clans)
    const headerProps = {
        label: t("label"),
        title: t("title"),
        description: t("description")
    }

    const [page, setPage] = useState(1)
    const isFirstPage = page === 1
    const canGoBack = page > 1

    const [sortColumn, setSortColumn] = useState<ClanStatsColumns | undefined>(undefined)
    const { data, isLoading, isFetching, isError, error } = useClanStatsLeaderboard({
        page,
        column: sortColumn,
        count: ROWS_PER_PAGE
    })
    const queryClient = useQueryClient()

    const [found, setFound] = useState<{ groupId: string } | null>(null)
    // A new ref for each find, so finding the same clan again scrolls back to it
    const scrollToFound = useCallback(
        (row: HTMLTableRowElement | null) => {
            if (found) row?.scrollIntoView({ behavior: "smooth", block: "center" })
        },
        [found]
    )

    const registerHeading = useCallback(
        (columnName: ClanStatsColumns, title: string): THParams => ({
            isActive: (sortColumn ?? "weighted_contest_score") === columnName,
            title,
            setSortColumn: () => setSortColumn(old => (columnName !== old ? columnName : undefined))
        }),
        [sortColumn]
    )

    if (isError) {
        return (
            <>
                <PageHeader {...headerProps} />
                <Alert variant="error">{t("error", { message: error.message })}</Alert>
            </>
        )
    }

    return (
        <>
            <PageHeader
                {...headerProps}
                actions={
                    <div className="flex items-center gap-1">
                        <Button
                            variant="ghost"
                            size="icon"
                            aria-label={t("controls.refresh")}
                            onClick={() =>
                                queryClient.refetchQueries([
                                    "raidhub",
                                    "leaderboard",
                                    "clan",
                                    sortColumn ?? "weighted_contest_score",
                                    page
                                ])
                            }>
                            <RefreshCw />
                        </Button>
                        <Button
                            variant="outline"
                            size="icon"
                            aria-label={t("controls.firstPage")}
                            disabled={isFirstPage}
                            onClick={() => setPage(1)}>
                            <ChevronsLeft />
                        </Button>
                        <Button
                            variant="outline"
                            size="icon"
                            aria-label={t("controls.previousPage")}
                            disabled={!canGoBack}
                            onClick={() => setPage(page => Math.max(1, page - 1))}>
                            <ChevronLeft />
                        </Button>
                        <Button
                            variant="outline"
                            size="icon"
                            aria-label={t("controls.nextPage")}
                            onClick={() => setPage(page => page + 1)}>
                            <ChevronRight />
                        </Button>
                    </div>
                }
            />
            <ClanSearch
                column={sortColumn ?? "weighted_contest_score"}
                count={ROWS_PER_PAGE}
                onFound={(groupId, foundPage, entries) => {
                    queryClient.setQueryData(
                        [
                            "raidhub",
                            "leaderboard",
                            "clan",
                            sortColumn ?? "weighted_contest_score",
                            foundPage
                        ],
                        entries
                    )
                    setPage(foundPage)
                    setFound({ groupId })
                }}
            />
            <Table className="min-w-300 table-fixed">
                <TableHeader>
                    <TableRow>
                        <TableHead className="max-lg:bg-background left-0 z-10 w-10 max-lg:sticky">
                            #
                        </TableHead>
                        <TableHead className="max-lg:bg-background left-10 z-10 max-lg:sticky">
                            {t("column.clan")}
                        </TableHead>
                        <TH
                            width="w-28"
                            {...registerHeading(
                                "weighted_contest_score",
                                t("column.weightedContestScore")
                            )}
                        />
                        <TH
                            width="w-28"
                            {...registerHeading(
                                "total_contest_score",
                                t("column.totalContestScore")
                            )}
                        />
                        <TH {...registerHeading("fresh_clears", t("column.freshClears"))} />
                        <TH
                            {...registerHeading(
                                "average_fresh_clears",
                                t("column.averageFreshClears")
                            )}
                        />
                        <TH {...registerHeading("clears", t("column.clears"))} />
                        <TH {...registerHeading("average_clears", t("column.averageClears"))} />
                        <TH {...registerHeading("sherpas", t("column.sherpas"))} />
                        <TH {...registerHeading("average_sherpas", t("column.averageSherpas"))} />
                        <TH
                            width="w-28"
                            {...registerHeading(
                                "time_played_seconds",
                                t("column.timePlayedSeconds")
                            )}
                        />
                        <TH
                            width="w-28"
                            {...registerHeading(
                                "average_time_played_seconds",
                                t("column.averageTimePlayedSeconds")
                            )}
                        />
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {!isLoading && !isFetching
                        ? data.map((entry, idx) => {
                              const rank = (page - 1) * ROWS_PER_PAGE + idx + 1
                              const isFound = found?.groupId === entry.clan.groupId
                              return (
                                  <TableRow
                                      key={entry.clan.groupId}
                                      ref={isFound ? scrollToFound : undefined}
                                      aria-current={isFound || undefined}
                                      className={cn(isFound && "bg-muted")}>
                                      <TableCell
                                          className={cn(
                                              "max-lg:bg-background left-0 z-10 py-2 tabular-nums max-lg:sticky",
                                              isFound && "max-lg:bg-muted",
                                              rank <= 3
                                                  ? "text-raidhub font-semibold"
                                                  : "text-subtle"
                                          )}>
                                          {rank}
                                      </TableCell>
                                      <TableCell
                                          className={cn(
                                              "max-lg:bg-background left-10 z-10 overflow-hidden py-2 max-lg:sticky",
                                              isFound && "max-lg:bg-muted"
                                          )}>
                                          <Link
                                              href={`/clan/${entry.clan.groupId}`}
                                              className="text-inherit">
                                              <div className="flex items-center justify-start gap-3">
                                                  <ClanBannerComponent
                                                      id={entry.clan.groupId}
                                                      data={entry.clan.clanBannerData}
                                                      sx={2}
                                                  />
                                                  <div className="min-w-0 flex-1">
                                                      <div className="truncate">
                                                          {entry.clan.name}
                                                      </div>
                                                      <div className="text-muted-foreground truncate">{`[${entry.clan.callSign}]`}</div>
                                                  </div>
                                              </div>
                                          </Link>
                                      </TableCell>
                                      <TableCell numeric className="px-2 py-2">
                                          {formattedNumber(entry.weightedContestScore, locale, 3)}
                                      </TableCell>
                                      <TableCell numeric className="px-2 py-2">
                                          {formattedNumber(entry.totalContestScore, locale, 3)}
                                      </TableCell>
                                      <TableCell numeric className="px-2 py-2">
                                          {formattedNumber(entry.freshClears, locale, 0)}
                                      </TableCell>
                                      <TableCell numeric className="px-2 py-2">
                                          {formattedNumber(entry.averageFreshClears, locale, 0)}
                                      </TableCell>
                                      <TableCell numeric className="px-2 py-2">
                                          {formattedNumber(entry.clears, locale, 0)}
                                      </TableCell>
                                      <TableCell numeric className="px-2 py-2">
                                          {formattedNumber(entry.averageClears, locale, 0)}
                                      </TableCell>
                                      <TableCell numeric className="px-2 py-2">
                                          {formattedNumber(entry.sherpas, locale, 0)}
                                      </TableCell>
                                      <TableCell numeric className="px-2 py-2">
                                          {formattedNumber(entry.averageSherpas, locale, 0)}
                                      </TableCell>
                                      <TableCell numeric className="px-2 py-2">
                                          {secondsToYDHMS(entry.timePlayedSeconds, 3, formatLocale)}
                                      </TableCell>
                                      <TableCell numeric className="px-2 py-2">
                                          {secondsToYDHMS(
                                              entry.averageTimePlayedSeconds,
                                              3,
                                              formatLocale
                                          )}
                                      </TableCell>
                                  </TableRow>
                              )
                          })
                        : Array.from({ length: ROWS_PER_PAGE }, (_, idx) => (
                              <TableRow key={idx}>
                                  <TableCell className="max-lg:bg-background text-subtle left-0 z-10 py-2 tabular-nums max-lg:sticky">
                                      {(page - 1) * ROWS_PER_PAGE + idx + 1}
                                  </TableCell>
                                  <TableCell className="max-lg:bg-background left-10 z-10 py-2 max-lg:sticky">
                                      <Skeleton className="h-10 w-40" />
                                  </TableCell>
                                  {Array.from({ length: 10 }, (_, col) => (
                                      <TableCell key={col} numeric className="px-2 py-2">
                                          <Skeleton className="ml-auto h-4 w-16" />
                                      </TableCell>
                                  ))}
                              </TableRow>
                          ))}
                </TableBody>
            </Table>
        </>
    )
}

const TH = ({ isActive, title, setSortColumn, width = "w-20" }: THParams) => {
    return (
        <TableHead
            numeric
            onClick={setSortColumn}
            aria-sort={isActive ? "descending" : undefined}
            className={cn(
                "hover:text-foreground h-auto cursor-pointer px-2 py-2 align-bottom leading-tight tracking-normal whitespace-normal transition-colors",
                width,
                isActive && "text-foreground"
            )}>
            <span className="inline-flex items-end justify-end gap-1">
                <span>{title}</span>
                {isActive ? (
                    <ArrowDown className="text-raidhub mb-0.5 size-3 shrink-0" />
                ) : (
                    <ChevronsUpDown className="mb-0.5 size-3 shrink-0 opacity-40" />
                )}
            </span>
        </TableHead>
    )
}
