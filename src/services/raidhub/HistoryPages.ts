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
        if (pages.some(page => page.isError && !page.data)) return "failed"
        const complete =
            pages.length > 0 &&
            pages.every(
                ({ data }) =>
                    data && (!data.nextCursor || held.get(data.membershipId)?.has(data.nextCursor))
            )
        return complete ? "complete" : "loading"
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
