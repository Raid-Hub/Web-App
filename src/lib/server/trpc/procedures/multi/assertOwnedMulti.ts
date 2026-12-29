import { TRPCError } from "@trpc/server"

export function assertOwnedMulti<T extends { ownerId: string }>(
    multi: T | null,
    userId: string
): asserts multi is T {
    if (!multi) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Multi PGCR not found" })
    }
    if (multi.ownerId !== userId) {
        throw new TRPCError({ code: "FORBIDDEN", message: "You do not own this Multi PGCR" })
    }
}
