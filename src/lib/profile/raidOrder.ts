export class RaidOrder {
    /**
     * Listed raids first in the viewer's order, then every raid the viewer has not placed in its
     * default relative position. Stored ids that are not in the current raid list are dropped.
     */
    static apply(defaultIds: readonly number[], stored: readonly number[]): number[] {
        const known = new Set(defaultIds)
        const placed = new Set<number>()
        const front: number[] = []
        for (const id of stored) {
            if (known.has(id) && !placed.has(id)) {
                placed.add(id)
                front.push(id)
            }
        }
        return [...front, ...defaultIds.filter(id => !placed.has(id))]
    }

    /** The full order after moving one raid a step earlier (-1) or later (1); unchanged at either end. */
    static move(
        defaultIds: readonly number[],
        stored: readonly number[],
        id: number,
        direction: -1 | 1
    ): number[] {
        const order = RaidOrder.apply(defaultIds, stored)
        const from = order.indexOf(id)
        const to = from + direction
        if (from === -1 || to < 0 || to >= order.length) return order
        ;[order[from], order[to]] = [order[to], order[from]]
        return order
    }
}
