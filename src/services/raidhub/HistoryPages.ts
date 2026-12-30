/** Totals over a player's history are only true once it is complete. */
export type HistoryStatus = "loading" | "complete" | "failed"

export class HistoryPages {
    /** Whether every page of every membership has arrived. A cursor not yet followed means more are coming. */
    static status(
        pages: readonly {
            data?: { membershipId: string; nextCursor: string | null }
            isError: boolean
        }[],
        held: ReadonlyMap<string, ReadonlySet<string>>
    ): HistoryStatus {
        const pending =
            pages.length === 0 ||
            pages.some(({ data, isError }) =>
                data
                    ? !!data.nextCursor && !held.get(data.membershipId)?.has(data.nextCursor)
                    : !isError
            )
        if (pending) return "loading"
        return pages.some(page => !page.data) ? "failed" : "complete"
    }

    /** A finished history stays up while a newer copy of it is paged in behind it. */
    static shown<T>(
        status: HistoryStatus,
        latest: T,
        lastComplete: T | null
    ): { status: HistoryStatus; history: T | null } {
        if (status === "complete") return { status, history: latest }
        if (lastComplete !== null) return { status: "complete", history: lastComplete }
        return { status, history: status === "failed" ? latest : null }
    }

    /**
     * Whether the older pages hang off a different cursor than the one the first page now returns.
     * The first cursor held for a membership is the first page's own.
     */
    static moved(held: ReadonlySet<string> | undefined, nextCursor: string | null): boolean {
        const [first] = held ?? []
        return (first ?? null) !== nextCursor
    }
}
