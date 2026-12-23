"use client"

import { useQueryClient, type QueryKey } from "@tanstack/react-query"
import { ChevronLeft, ChevronRight, ChevronsLeft, RefreshCw } from "lucide-react"
import { useCallback, useMemo, useState } from "react"
import { usePageProps } from "~/components/PageWrapper"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { usePage } from "~/hooks/util/usePage"
import { useQueryParams } from "~/hooks/util/useQueryParams"
import leaderboards from "~/messages/en/leaderboards.json"
import { getRaidHubApi } from "~/services/raidhub/common"
import { type RaidHubLeaderboardURL } from "~/services/raidhub/types"
import { Button } from "~/shad/button"
import { type PageProps } from "./Leaderboard"
import { LeaderboardSearch } from "./LeaderboardSearch"
import { LeaderboardWidthToggle } from "./LeaderboardWidth"

export const LeaderboardControls = (props: { hasPages: boolean; hasSearch: boolean }) => {
    const { t } = useTranslations("leaderboards", leaderboards)
    const { set, tx } = useQueryParams<{
        page: string
        position: string
    }>()
    const currentPage = usePage()
    const { entriesPerPage, apiUrl, params, queryKey } =
        usePageProps<PageProps<RaidHubLeaderboardURL>>()

    const queryClient = useQueryClient()
    const canGoBack = currentPage > 1
    const isFirstPage = currentPage === 1
    const [canGoForward] = useState(props.hasPages)

    const pagedQueryKey = useMemo<QueryKey>(
        () => [...queryKey, currentPage],
        [currentPage, queryKey]
    )

    const mutationFn = useCallback(
        async (membershipId: string) => {
            if (!props.hasSearch) {
                throw new Error("This function should not be called when search is enabled")
            }

            // @ts-expect-error generic hell
            return await getRaidHubApi(apiUrl, params, {
                search: membershipId,
                count: entriesPerPage
            }).then(res => res.response)
        },
        [props.hasSearch, apiUrl, params, entriesPerPage]
    )

    const handleGoToFirstPage = () => {
        set("page", "1", false)
    }

    const handleForwards = () => {
        tx(
            ({ set, remove }) => {
                remove("position")
                set("page", String(currentPage + 1))
            },
            {
                history: true
            }
        )
    }

    const handleBackwards = () => {
        tx(
            ({ set, remove }) => {
                remove("position")
                set("page", String(currentPage - 1))
            },
            {
                history: true
            }
        )
    }

    return (
        <>
            {props.hasSearch && (
                <LeaderboardSearch queryKeyWithoutPage={queryKey} mutationFn={mutationFn} />
            )}
            <div className="flex items-center gap-1">
                <LeaderboardWidthToggle />
                <Button
                    variant="ghost"
                    size="icon"
                    aria-label={t("controls.refresh")}
                    onClick={() => queryClient.refetchQueries(pagedQueryKey)}>
                    <RefreshCw />
                </Button>
                {props.hasPages && (
                    <>
                        <Button
                            variant="outline"
                            size="icon"
                            aria-label={t("controls.firstPage")}
                            disabled={isFirstPage}
                            onClick={handleGoToFirstPage}>
                            <ChevronsLeft />
                        </Button>
                        <Button
                            variant="outline"
                            size="icon"
                            aria-label={t("controls.previousPage")}
                            disabled={!canGoBack}
                            onClick={handleBackwards}>
                            <ChevronLeft />
                        </Button>
                        <Button
                            variant="outline"
                            size="icon"
                            aria-label={t("controls.nextPage")}
                            disabled={!canGoForward}
                            onClick={handleForwards}>
                            <ChevronRight />
                        </Button>
                    </>
                )}
            </div>
        </>
    )
}
