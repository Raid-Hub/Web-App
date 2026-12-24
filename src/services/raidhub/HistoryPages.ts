export class HistoryPages {
    /**
     * Whether the older pages hang off a different cursor than the one the first page now returns.
     * The first cursor held for a membership is the first page's own.
     */
    static moved(held: ReadonlySet<string> | undefined, nextCursor: string | null): boolean {
        const [first] = held ?? []
        return (first ?? null) !== nextCursor
    }
}
