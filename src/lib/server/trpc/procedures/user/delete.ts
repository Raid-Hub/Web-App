import { ProfileCache } from "~/lib/server/profiles/ProfileCache"
import { protectedProcedure } from "../.."

export const deleteUser = protectedProcedure.mutation(async ({ ctx }) => {
    const profiles = await ctx.prisma.profile.findMany({
        where: { bungieMembershipId: ctx.session.user.id },
        select: { destinyMembershipId: true, vanity: true }
    })

    const [, deleted] = await ctx.prisma.$transaction([
        // disconnect all profiles before deleting the user
        ctx.prisma.profile.updateMany({
            where: {
                bungieMembershipId: ctx.session.user.id
            },
            data: {
                bungieMembershipId: null
            }
        }),
        ctx.prisma.user.delete({
            where: {
                id: ctx.session.user.id
            }
        })
    ])

    profiles.forEach(p => ProfileCache.invalidate(p))

    await ctx.signOut({
        redirect: false
    })

    return deleted
})
