import { z } from "zod"
import { SOCIAL_PROVIDERS } from "~/lib/profile/SocialLinks"
import { ProfileCache } from "~/lib/server/profiles/ProfileCache"
import { protectedProcedure } from "../../.."

// delete account from user
export const removeProvider = protectedProcedure
    .input(z.object({ providerId: z.enum(SOCIAL_PROVIDERS) }))
    .mutation(async ({ input, ctx }) => {
        const userId = ctx.session.user.id

        const { count } = await ctx.prisma.socialLink.deleteMany({
            where: { ownerId: userId, provider: input.providerId }
        })

        if (count) await ProfileCache.invalidateOwnedBy(ctx.prisma, userId)
    })
