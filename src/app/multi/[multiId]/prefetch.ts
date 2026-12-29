import { TRPCClientError } from "@trpc/client"
import { TRPCError } from "@trpc/server"
import { notFound } from "next/navigation"
import { reactRequestDedupe } from "~/lib/react-cache"
import { trpcServer } from "~/lib/server/trpc/rpc"

export const prefetchMultiPGCR = reactRequestDedupe(async (multiId: string) => {
    return await trpcServer.multi.get.query({ id: multiId }).catch((error: unknown) => {
        // The in-process link wraps the procedure's TRPCError as the client error's cause.
        if (
            error instanceof TRPCClientError &&
            error.cause instanceof TRPCError &&
            error.cause.code === "NOT_FOUND"
        ) {
            notFound()
        }
        throw error
    })
})
