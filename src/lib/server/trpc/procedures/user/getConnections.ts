import { protectedProcedure } from "../.."

export const getConnections = protectedProcedure.query(async ({ ctx }) => {
    const links = await ctx.prisma.socialLink.findMany({
        where: { ownerId: ctx.session.user.id },
        select: { provider: true, displayName: true }
    })

    return new Map(links.map(({ provider, displayName }) => [provider, displayName]))
})
