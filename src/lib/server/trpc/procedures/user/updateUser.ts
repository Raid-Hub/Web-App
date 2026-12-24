import { TRPCError } from "@trpc/server"
import { revalidatePath } from "next/cache"
import { z } from "zod"
import { ProfilePictureStorage } from "~/lib/server/profiles/ProfilePictureStorage"
import { protectedProcedure } from "../.."

export const updateUser = protectedProcedure
    .input(
        z.object({
            destinyMembershipId: z.string(),
            data: z.object({
                name: z.string().optional(),
                image: z.string().nullable().optional()
            })
        })
    )
    .mutation(async ({ input, ctx }) => {
        const { image } = input.data
        if (
            typeof image === "string" &&
            !(await ProfilePictureStorage.fromEnv().isUploadOf(ctx.session.user.id, image))
        ) {
            throw new TRPCError({ code: "BAD_REQUEST", message: "Invalid profile picture." })
        }

        const updated = await ctx.prisma.user.update({
            where: {
                id: ctx.session.user.id
            },
            data: {
                name: input.data.name,
                image: input.data.image
            },
            include: {
                profiles: {
                    select: {
                        destinyMembershipId: true,
                        vanity: true
                    }
                }
            }
        })

        updated.profiles.forEach(p => {
            if (p.vanity) {
                revalidatePath(`/user/${p.vanity}`)
            }
            revalidatePath(`/profile/${p.destinyMembershipId}`)
        })

        return updated
    })
