import { TRPCError } from "@trpc/server"
import { z } from "zod"
import { RaidHubError } from "~/services/raidhub/RaidHubError"
import { DeveloperKeysClient } from "~/services/raidhub/developerKeys"
import { protectedProcedure } from "../../.."

const keysProcedure = protectedProcedure.use(({ ctx, next }) => {
    const token = ctx.session.raidHubAccessToken?.value
    if (!token) {
        throw new TRPCError({
            code: "UNAUTHORIZED",
            message: "Your RaidHub session has expired. Sign in again."
        })
    }
    return next({ ctx: { ...ctx, keys: new DeveloperKeysClient(token) } })
})

export const listApiKeys = keysProcedure.query(({ ctx }) => ctx.keys.list())

export const createApiKey = keysProcedure
    .input(z.object({ name: z.string().trim().min(1).max(60) }))
    .mutation(async ({ ctx, input }) => {
        try {
            return await ctx.keys.create(input.name)
        } catch (err) {
            if (err instanceof RaidHubError && (err.errorCode as string) === "ApiKeyLimitError") {
                throw new TRPCError({
                    code: "CONFLICT",
                    message: "You already have 3 active keys. Revoke one to create another."
                })
            }
            throw err
        }
    })

export const revokeApiKey = keysProcedure
    .input(z.object({ keyId: z.string().regex(/^\d+$/) }))
    .mutation(({ ctx, input }) => ctx.keys.revoke(input.keyId))
