import { z } from "zod"
import { protectedProcedure } from "../../../.."

export const updateLeaderboardConfirmation = protectedProcedure
    .input(z.object({ confirmed: z.boolean() }))
    .mutation(async ({ input, ctx }) => {
        await ctx.prisma.account.update({
            where: {
                uniqueProviderUser: {
                    provider: "speedrun",
                    userId: ctx.session.user.id
                }
            },
            data: {
                speedrunLeaderboardConfirmed: input.confirmed
            }
        })
    })
