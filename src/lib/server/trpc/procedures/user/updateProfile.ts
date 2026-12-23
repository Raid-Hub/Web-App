import { revalidatePath } from "next/cache"
import { z } from "zod"
import { EmblemCatalog } from "~/lib/server/profiles/EmblemCatalog"
import { ProfileSettings } from "~/lib/server/profiles/ProfileSettings"
import ServerBungieClient from "~/services/bungie/ServerBungieClient"
import { protectedProcedure } from "../.."

export const updateProfile = protectedProcedure
    .input(
        z.object({
            destinyMembershipId: z.string(),
            data: z.object({
                pinnedActivityId: z.string().nullable().optional(),
                preferredEmblemHash: z.number().int().min(0).max(0xffffffff).nullable().optional()
            })
        })
    )
    .mutation(async ({ input, ctx }) => {
        const updated = await new ProfileSettings(
            ctx.prisma,
            new EmblemCatalog(new ServerBungieClient({ timeout: 10000 }))
        ).update(ctx.session.user.profiles, input.destinyMembershipId, input.data)

        if (updated.vanity) {
            revalidatePath(`/user/${updated.vanity}`)
        }
        revalidatePath(`/profile/${updated.destinyMembershipId}`)

        return updated
    })
