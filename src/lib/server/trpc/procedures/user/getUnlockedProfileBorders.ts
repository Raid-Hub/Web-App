import { z } from "zod"
import { ProfileSettingsFactory } from "~/lib/server/profiles/ProfileSettingsFactory"
import { protectedProcedure } from "../.."

export const getUnlockedProfileBorders = protectedProcedure
    .input(z.object({ destinyMembershipId: z.string() }))
    .query(({ input, ctx }) =>
        ProfileSettingsFactory.create(ctx.prisma).unlockedBorders(
            ctx.session.user.profiles,
            input.destinyMembershipId,
            ctx.session.raidHubAccessToken?.value
        )
    )
