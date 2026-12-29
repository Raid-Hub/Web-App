import { TRPCError } from "@trpc/server"
import { cookies } from "next/headers"
import { AuthServiceSessions } from "~/lib/server/auth/service/AuthServiceSessions"
import { ProfileCache } from "~/lib/server/profiles/ProfileCache"
import { protectedProcedure } from "../.."

export const deleteUser = protectedProcedure.mutation(async ({ ctx }) => {
    const profiles = await ctx.prisma.profile.findMany({
        where: { bungieMembershipId: ctx.session.user.id },
        select: { destinyMembershipId: true, vanity: true }
    })

    const sessions = AuthServiceSessions.fromEnv()
    const cookieStore = await cookies()

    // Access is removed first, so a failure leaves the account in place instead of orphaning it.
    if (!(await sessions.disconnect(cookieStore))) {
        throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Could not remove access." })
    }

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

    sessions.clear(cookieStore)

    return deleted
})
