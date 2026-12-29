import { z } from "zod"
import { ProfileDirectoryFactory } from "~/lib/server/profiles/ProfileDirectoryFactory"
import { publicProcedure } from "../.."

export const getProfile = publicProcedure
    .input(
        z.union([
            z.object({
                destinyMembershipId: z.string()
            }),
            z.object({
                vanity: z.string().toLowerCase()
            })
        ])
    )
    .query(({ input, ctx }) => ProfileDirectoryFactory.create(ctx.prisma).findUnique(input))
