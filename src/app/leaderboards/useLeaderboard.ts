import {
    useQuery,
    type QueryFunction,
    type QueryKey,
    type UseQueryResult
} from "@tanstack/react-query"
import { type LeaderboardEntry } from "./LeaderboardEntries"

type Entries<T extends "player" | "team"> = Extract<
    LeaderboardEntry,
    {
        type: T
    }
>[]

export type UseLeaderboardResult<T extends "player" | "team" = "player" | "team"> = UseQueryResult<
    Entries<T>,
    Error
>

// Matches the 900s ISR window of the leaderboard pages, so server-rendered initialData younger
// than that is not refetched on mount.
const LEADERBOARD_STALE_TIME_MS = 900_000

export const useLeaderboard = <R, K extends QueryKey, T extends "player" | "team">(params: {
    initialData?: R
    initialDataUpdatedAt?: number
    queryKey: K
    queryFn: QueryFunction<R, K>
    select: (data: R) => Entries<T>
    suspense?: boolean
}) =>
    useQuery<R, Error, Entries<T>, K>({
        staleTime: LEADERBOARD_STALE_TIME_MS,
        keepPreviousData: false,
        suspense: true,
        enabled: typeof window !== "undefined",
        ...params
    })
