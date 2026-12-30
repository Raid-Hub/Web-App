import { Collection } from "@discordjs/collection"
import {
    useQueries,
    useQuery,
    useQueryClient,
    type Query,
    type UseQueryOptions
} from "@tanstack/react-query"
import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { useSession } from "~/hooks/app/useSession"
import { HistoryPages, type HistoryStatus } from "./HistoryPages"
import { RaidHubError } from "./RaidHubError"
import { getRaidHubApi } from "./common"
import { type RaidHubInstanceForPlayer, type RaidHubPlayerHistoryResponse } from "./types"

async function getActivities({
    membershipId,
    cursor,
    bearerToken
}: {
    membershipId: string
    cursor?: string
    bearerToken?: string
}) {
    const authHeaders: HeadersInit = bearerToken
        ? {
              Authorization: `Bearer ${bearerToken}`
          }
        : {}

    try {
        const response = await getRaidHubApi(
            "/player/{membershipId}/history",
            { membershipId },
            { cursor, count: cursor ? 2000 : 250 },
            {
                headers: authHeaders
            }
        )
        return response.response
    } catch (error) {
        if (error instanceof RaidHubError && error.errorCode === "PlayerNotFoundError") {
            return { membershipId, nextCursor: null, activities: [] }
        }
        throw error
    }
}

const useCreateQuery = <T = RaidHubPlayerHistoryResponse>(
    opts?: UseQueryOptions<RaidHubPlayerHistoryResponse, Error, T>
) => {
    const session = useSession()
    // Pages read with a viewer's token are cached apart from public ones.
    const viewer = session.data?.raidHubAccessToken ? session.data.user.id : ""

    return useCallback(
        (
            membershipId: string,
            cursor?: string,
            overrides: UseQueryOptions<RaidHubPlayerHistoryResponse, Error, T> = {}
        ): UseQueryOptions<RaidHubPlayerHistoryResponse, Error, T> => ({
            queryKey: [
                "raidhub",
                "player",
                "activities",
                membershipId,
                cursor ?? "",
                viewer
            ] as const,
            queryFn: () =>
                getActivities({
                    membershipId,
                    cursor,
                    bearerToken: session.data?.raidHubAccessToken?.value
                }),
            refetchIntervalInBackground: false,
            retry: false,
            ...opts,
            ...overrides,
            ...(session.status === "loading" ? { enabled: false } : {})
        }),
        [opts, viewer, session.data?.raidHubAccessToken?.value, session.status]
    )
}

export const useRaidHubActivtiesFirstPage = <T = RaidHubPlayerHistoryResponse>(
    membershipId: string,
    opts?: UseQueryOptions<RaidHubPlayerHistoryResponse, Error, T>
) => {
    const createQuery = useCreateQuery(opts)

    return useQuery(createQuery(membershipId))
}
/**
 * @returns The activities of all memberships in reverse chronological order. Loading lasts until
 * every page of every membership has arrived.
 */
export const useRaidHubActivities = (
    membershipIds: string[],
    { areMembershipsFetched }: { areMembershipsFetched: boolean }
): {
    refresh: () => void
    activities: Collection<string, RaidHubInstanceForPlayer>
    isLoading: boolean
    historyStatus: HistoryStatus
} => {
    const queryClient = useQueryClient()
    // Collection of membership IDs and their cursors
    const [cursors, setCursors] = useState(() => new Collection<string, Set<string>>())

    const createQuery = useCreateQuery()
    const session = useSession()
    const lastCompleteRef = useRef<{
        key: string
        activities: Collection<string, RaidHubInstanceForPlayer>
    } | null>(null)

    const removeOlderPages = useCallback(
        (membershipId: string) =>
            queryClient.removeQueries({
                queryKey: ["raidhub", "player", "activities", membershipId],
                predicate: query => query.queryKey[4] !== ""
            }),
        [queryClient]
    )

    const handleSuccessfulFirstPage = useCallback(
        (data: RaidHubPlayerHistoryResponse) => {
            setCursors(oldCursors => {
                if (!HistoryPages.moved(oldCursors.get(data.membershipId), data.nextCursor)) {
                    return oldCursors
                }
                removeOlderPages(data.membershipId)
                return oldCursors
                    .clone()
                    .set(data.membershipId, new Set(data.nextCursor ? [data.nextCursor] : []))
            })
        },
        [removeOlderPages]
    )

    const updateCursors = useCallback((data: RaidHubPlayerHistoryResponse) => {
        const { membershipId, nextCursor } = data
        if (!nextCursor) return

        setCursors(oldCursors => {
            const membershipCursors = oldCursors.get(membershipId)
            if (membershipCursors?.has(nextCursor)) return oldCursors

            const newCursors = oldCursors.clone()
            if (!membershipCursors) {
                newCursors.set(membershipId, new Set([nextCursor]))
            } else {
                newCursors.get(membershipId)!.add(nextCursor)
            }
            return newCursors
        })
    }, [])

    const allQueryOptions = useMemo(() => {
        const primaryQueries = membershipIds.map(membershipId =>
            createQuery(membershipId, undefined, {
                keepPreviousData: true,
                staleTime: 150_000,
                refetchInterval: 300_000,
                refetchIntervalInBackground: false,
                refetchOnWindowFocus: true,
                refetchOnReconnect: true,
                onSuccess: handleSuccessfulFirstPage
            })
        )
        const additionalQueries = cursors.map((cursors, membershipId) =>
            Array.from(cursors).map(c =>
                createQuery(membershipId, c, {
                    staleTime: Infinity,
                    refetchOnWindowFocus: false,
                    refetchOnReconnect: false,
                    onSuccess: updateCursors
                })
            )
        )
        return [...primaryQueries, ...additionalQueries.flat()]
    }, [membershipIds, cursors, createQuery, handleSuccessfulFirstPage, updateCursors])

    const queries = useQueries({
        queries: allQueryOptions
    })

    useEffect(() => {
        queries.forEach(query => {
            if (query.data) {
                updateCursors(query.data)
            }
        })
    }, [queries, updateCursors])

    const status = areMembershipsFetched ? HistoryPages.status(queries, cursors) : "loading"

    // Pages are merged once, when no more are coming. Page arrays keep their identity until the
    // query data changes, which lets the merged collection be reused across unrelated renders.
    const pages = status === "loading" ? [] : queries.map(q => q.data?.activities)
    const mergedRef = useRef<{
        pages: typeof pages
        activities: Collection<string, RaidHubInstanceForPlayer>
    } | null>(null)
    if (
        !mergedRef.current ||
        mergedRef.current.pages.length !== pages.length ||
        pages.some((page, i) => page !== mergedRef.current?.pages[i])
    ) {
        mergedRef.current = {
            pages,
            activities: new Collection(
                pages
                    .flatMap(page => page ?? [])
                    .map(a => ({ a, completedAt: Date.parse(a.dateCompleted) }))
                    .sort((x, y) => y.completedAt - x.completedAt)
                    .map(({ a }) => [a.instanceId, a])
            )
        }
    }

    // A history belongs to the accounts it covers and the viewer it was read for
    const key = [session.data?.user.id ?? "", ...membershipIds].join()
    const lastComplete = lastCompleteRef.current
    const shown = HistoryPages.shown(
        status,
        mergedRef.current.activities,
        lastComplete?.key === key ? lastComplete.activities : null
    )
    if (status === "complete") {
        lastCompleteRef.current = { key, activities: mergedRef.current.activities }
    }
    const activities = shown.history ?? mergedRef.current.activities
    const historyStatus = shown.status
    const isLoading = historyStatus === "loading"

    return useMemo(
        () => ({
            refresh: () => {
                const predicate = (query: Query) => {
                    return (
                        query.queryKey[0] === "raidhub" &&
                        query.queryKey[1] === "player" &&
                        query.queryKey[2] === "activities" &&
                        membershipIds.includes(query.queryKey[3] as string) &&
                        query.queryKey[4] === ""
                    )
                }

                lastCompleteRef.current = null
                membershipIds.forEach(removeOlderPages)
                setCursors(oldCursors =>
                    oldCursors.filter((_, membershipId) => !membershipIds.includes(membershipId))
                )

                void Promise.all([
                    // Resetting will set the status to loading
                    queryClient.resetQueries({
                        predicate
                    }),
                    queryClient.refetchQueries({
                        predicate,
                        type: "active"
                    })
                ])
            },
            activities,
            isLoading,
            historyStatus
        }),
        [membershipIds, activities, isLoading, historyStatus, queryClient, removeOlderPages]
    )
}
