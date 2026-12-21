"use client"

import { useQueryClient } from "@tanstack/react-query"
import Link from "next/link"
import { useCallback, useState } from "react"
import { ClanBannerComponent } from "~/components/clan/ClanBanner"
import NextArrow from "~/components/icons/NextArrow"
import PreviousArrow from "~/components/icons/PreviousArrow"
import PreviousArrowSkip from "~/components/icons/PreviousArrowSkip"
import ReloadArrow from "~/components/icons/ReloadArrow"
import { useLocale } from "~/components/providers/LocaleManager"
import { cn } from "~/lib/tw"
import { type ClanStatsColumns } from "~/services/raidhub/types"
import { useClanStatsLeaderboard } from "~/services/raidhub/useClanStatsLeaderboard"
import { formattedNumber, secondsToYDHMS } from "~/util/presentation/formatting"

type THParams = { title: string; setSortColumn: () => void; isActive: boolean }

const ROWS_PER_PAGE = 50

const rowClass = "[&:nth-child(even)>*]:bg-[#1a1a1a] [&:nth-child(odd)>*]:bg-[#0d0d0d]"

export const ClanLeaderboards = () => {
    const { locale } = useLocale()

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

    const registerHeading = useCallback(
        (columnName: ClanStatsColumns, title?: string): THParams => ({
            isActive: sortColumn === columnName,
            title:
                title ??
                columnName
                    .split("_")
                    .map(s => s.charAt(0).toUpperCase() + s.substring(1))
                    .join(" "),
            setSortColumn: () => setSortColumn(old => (columnName !== old ? columnName : undefined))
        }),
        [sortColumn]
    )

    if (isError) {
        return <div>Something went wrong. {error.message}</div>
    }

    return (
        <>
            <div className="relative w-max max-w-full overflow-auto border border-[color-mix(in_srgb,var(--color-line-dark),#0000_40%)] bg-[color-mix(in_srgb,var(--color-surface-dark),#0000_40%)] p-2 transition-transform duration-100 ease-in-out">
                <div className="flex items-center justify-center gap-4">
                    <ReloadArrow
                        sx={25}
                        color="white"
                        hoverColor="orange"
                        pointer
                        onClick={() =>
                            queryClient.refetchQueries([
                                "raidhub",
                                "leaderboard",
                                "clan",
                                sortColumn ?? "weighted_contest_score",
                                page
                            ])
                        }
                    />
                    <PreviousArrowSkip
                        sx={20}
                        color={!isFirstPage ? "white" : "gray"}
                        hoverColor="orange"
                        pointer
                        aria-disabled={isFirstPage}
                        onClick={!isFirstPage ? () => setPage(1) : undefined}
                    />
                    <PreviousArrow
                        sx={20}
                        color={canGoBack ? "white" : "gray"}
                        hoverColor="orange"
                        pointer
                        aria-disabled={!canGoBack}
                        onClick={
                            canGoBack ? () => setPage(page => Math.max(1, page - 1)) : undefined
                        }
                    />
                    <NextArrow
                        sx={20}
                        color="white"
                        hoverColor="orange"
                        pointer
                        onClick={() => setPage(page => page + 1)}
                    />
                </div>
            </div>
            <div className="relative max-h-[max(400px,100vh)] w-full overflow-x-scroll overflow-y-auto border border-[#8f8f8f]">
                <table className="w-full border-collapse border-spacing-0 border border-[#8f8f8f] text-[min(max(0.75rem,1vw),1rem)] [&_thead]:sticky [&_thead]:top-0 [&_thead]:z-[2]">
                    <thead>
                        <tr>
                            <th className="sticky left-0 z-[2] min-w-[50px] bg-black">#</th>
                            <th className="sticky left-[50px] z-[2] bg-black">Clan</th>
                            <TH
                                {...registerHeading(
                                    "weighted_contest_score",
                                    "Weighted World First Score"
                                )}
                            />
                            <TH
                                {...registerHeading(
                                    "total_contest_score",
                                    "Total World First Score"
                                )}
                            />
                            <TH {...registerHeading("fresh_clears", "Full Clears")} />
                            <TH {...registerHeading("average_fresh_clears", "Avg Full Clears")} />
                            <TH {...registerHeading("clears")} />
                            <TH {...registerHeading("average_clears", "Avg Clears")} />
                            <TH {...registerHeading("sherpas")} />
                            <TH {...registerHeading("average_sherpas", "Avg Sherpas")} />
                            <TH {...registerHeading("time_played_seconds", "In Raid Time")} />
                            <TH
                                {...registerHeading(
                                    "average_time_played_seconds",
                                    "Avg In Raid Time"
                                )}
                            />
                        </tr>
                    </thead>
                    <tbody>
                        {!isLoading && !isFetching
                            ? data.map((entry, idx) => (
                                  <tr key={entry.clan.groupId} className={rowClass}>
                                      <td className="sticky left-0 z-[1] text-center">
                                          {(page - 1) * ROWS_PER_PAGE + idx + 1}
                                      </td>
                                      <th className="sticky left-[50px] z-[1] max-w-48 min-w-48">
                                          <Link
                                              href={`/clan/${entry.clan.groupId}`}
                                              className="[color:unset]">
                                              <div className="flex items-center justify-start gap-4 px-2 py-[0.2rem]">
                                                  <ClanBannerComponent
                                                      id={entry.clan.groupId}
                                                      data={entry.clan.clanBannerData}
                                                      sx={4}
                                                  />
                                                  <div className="flex-1">
                                                      <div>{entry.clan.name}</div>
                                                      <div className="font-light">{`[${entry.clan.callSign}]`}</div>
                                                  </div>
                                              </div>
                                          </Link>
                                      </th>
                                      <td className="text-center">
                                          {formattedNumber(entry.weightedContestScore, locale, 3)}
                                      </td>
                                      <td className="text-center">
                                          {formattedNumber(entry.totalContestScore, locale, 3)}
                                      </td>
                                      <td className="text-center">
                                          {formattedNumber(entry.freshClears, locale, 0)}
                                      </td>
                                      <td className="text-center">
                                          {formattedNumber(entry.averageFreshClears, locale, 0)}
                                      </td>
                                      <td className="text-center">
                                          {formattedNumber(entry.clears, locale, 0)}
                                      </td>
                                      <td className="text-center">
                                          {formattedNumber(entry.averageClears, locale, 0)}
                                      </td>
                                      <td className="text-center">
                                          {formattedNumber(entry.sherpas, locale, 0)}
                                      </td>
                                      <td className="text-center">
                                          {formattedNumber(entry.averageSherpas, locale, 0)}
                                      </td>
                                      <td className="text-center">
                                          {secondsToYDHMS(entry.timePlayedSeconds, 3)}
                                      </td>
                                      <td className="text-center">
                                          {secondsToYDHMS(entry.averageTimePlayedSeconds, 3)}
                                      </td>
                                  </tr>
                              ))
                            : Array.from({ length: ROWS_PER_PAGE }, (_, idx) => (
                                  <tr key={idx} className={rowClass}>
                                      <td className="sticky left-0 z-[1] text-center">
                                          {(page - 1) * ROWS_PER_PAGE + idx + 1}
                                      </td>
                                      <th className="sticky left-[50px] z-[1] max-w-48 min-w-48" />
                                      <td className="text-center" />
                                      <td className="text-center" />
                                      <td className="text-center" />
                                      <td className="text-center" />
                                      <td className="text-center" />
                                      <td className="text-center" />
                                      <td className="text-center" />
                                      <td className="text-center" />
                                      <td className="text-center" />
                                      <td className="text-center" />
                                  </tr>
                              ))}
                    </tbody>
                </table>
            </div>
        </>
    )
}

const TH = ({ isActive, title, setSortColumn }: THParams) => {
    return (
        <th
            onClick={setSortColumn}
            className={cn(
                "relative h-12 max-w-[16ch] min-w-[16ch] cursor-pointer px-3 py-1 [transition:background-color_0.1s] hover:bg-[#fa8b14]",
                isActive ? "bg-[#202020]" : "bg-black"
            )}>
            <div className="h-full">
                {title} {isActive ? "▼" : ""}
            </div>
        </th>
    )
}
