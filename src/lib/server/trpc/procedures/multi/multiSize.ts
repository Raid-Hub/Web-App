import { TRPCError } from "@trpc/server"

const MIN_MULTI_SIZE = 2
export const MAX_MULTI_SIZE = 50

export interface MultiSizeChange {
    currentSize: number
    add?: readonly string[]
    remove?: readonly string[]
}

export function assertValidMultiSize({ currentSize, add, remove }: MultiSizeChange): void {
    const resultingSize = currentSize + (add?.length ?? 0) - (remove?.length ?? 0)

    if (resultingSize < MIN_MULTI_SIZE) {
        throw new TRPCError({
            code: "BAD_REQUEST",
            message: `A Multi PGCR must keep at least ${MIN_MULTI_SIZE} instances`
        })
    }

    if (resultingSize > MAX_MULTI_SIZE) {
        throw new TRPCError({
            code: "BAD_REQUEST",
            message: `A Multi PGCR cannot have more than ${MAX_MULTI_SIZE} instances`
        })
    }
}
