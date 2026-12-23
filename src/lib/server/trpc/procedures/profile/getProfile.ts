import { z } from "zod"
import { ProfileDirectory } from "~/lib/server/profiles/ProfileDirectory"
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
    .query(({ input, ctx }) => new ProfileDirectory(ctx.prisma).findUnique(input))
