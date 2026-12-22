import { cookies } from "next/headers"
import { AuthServiceSessions } from "~/lib/server/auth/service/AuthServiceSessions"
import { protectedProcedure } from "../.."

export const deleteUser = protectedProcedure.mutation(async ({ ctx }) => {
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

    const cookieStore = await cookies()
    AuthServiceSessions.fromEnv().clear(cookieStore)

    return deleted
})
