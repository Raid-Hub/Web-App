import { revalidatePath } from "next/cache"
import { z } from "zod"
import { DimLoadoutLink } from "~/lib/profile/DimLoadoutLink"
import { InstanceLoadouts } from "~/lib/profile/InstanceLoadouts"
import { PROFILE_BORDER_IDS } from "~/lib/profile/ProfileBorders"
import { CachedProfileBorderUnlocks } from "~/lib/server/profiles/CachedProfileBorderUnlocks"
import { ProfileSettingsFactory } from "~/lib/server/profiles/ProfileSettingsFactory"
import { protectedProcedure } from "../.."

export const updateProfile = protectedProcedure
    .input(
        z.object({
            destinyMembershipId: z.string(),
            data: z.object({
                pinnedActivityId: z.string().nullable().optional(),
                preferredEmblemHash: z.number().int().min(0).max(0xffffffff).nullable().optional(),
                profileBorder: z.enum(PROFILE_BORDER_IDS).nullable().optional(),
                tagInstanceOverride: z
                    .object({
                        raidId: z.number().int().positive(),
                        category: z.number().int().positive().max(0b111111),
                        instanceId: z
                            .string()
                            .regex(/^\d{1,19}$/)
                            .nullable()
                    })
                    .optional(),
                instanceLoadout: z
                    .object({
                        instanceId: z.string().regex(/^\d{1,19}$/),
                        loadout: z
                            .object({
                                url: z.string().max(DimLoadoutLink.MAX_LENGTH),
                                note: z.string().max(InstanceLoadouts.MAX_NOTE_LENGTH).optional()
                            })
                            .nullable()
                    })
                    .optional()
            })
        })
    )
    .mutation(async ({ input, ctx }) => {
        const updated = await ProfileSettingsFactory.create(ctx.prisma).update(
            ctx.session.user.profiles,
            input.destinyMembershipId,
            input.data,
            ctx.session.raidHubAccessToken?.value
        )

        if (input.data.profileBorder !== undefined) {
            CachedProfileBorderUnlocks.invalidate(updated.destinyMembershipId)
        }
        if (updated.vanity) {
            revalidatePath(`/user/${updated.vanity}`)
        }
        revalidatePath(`/profile/${updated.destinyMembershipId}`)
        if (input.data.instanceLoadout) {
            revalidatePath(`/pgcr/${input.data.instanceLoadout.instanceId}`)
        }

        return updated
    })
