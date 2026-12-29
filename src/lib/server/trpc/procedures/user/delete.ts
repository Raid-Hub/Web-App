import { TRPCError } from "@trpc/server"
import { cookies } from "next/headers"
import { AuthServiceConfig } from "~/lib/server/auth/service/AuthServiceConfig"
import { NewAuthSessions } from "~/lib/server/auth/service/NewAuthSessions"
import { ProfileCache } from "~/lib/server/profiles/ProfileCache"
import { protectedProcedure } from "../.."

export const deleteUser = protectedProcedure.mutation(async ({ ctx }) => {
    const profiles = await ctx.prisma.profile.findMany({
        where: { bungieMembershipId: ctx.session.user.id },
        select: { destinyMembershipId: true, vanity: true }
    })

    // Access is removed first, so a failure leaves the account in place instead of orphaning it.
    if (
        AuthServiceConfig.isEnabled() &&
        !(await NewAuthSessions.fromEnv().disconnect(await cookies()))
    ) {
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

    await ctx.signOut({
        redirect: false
    })

    return deleted
})
