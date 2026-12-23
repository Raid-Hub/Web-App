import { revalidatePath } from "next/cache"
import { z } from "zod"
import { ELEVATED_DIFFICULTIES } from "~/lib/manifest/elevatedDifficulties"
import { DimLoadoutLink } from "~/lib/profile/DimLoadoutLink"
import { RaidTagLoadouts } from "~/lib/profile/RaidTagLoadouts"
import { RaidTags } from "~/lib/profile/RaidTags"
import { EmblemCatalog } from "~/lib/server/profiles/EmblemCatalog"
import { ProfileSettings } from "~/lib/server/profiles/ProfileSettings"
import { RaidCatalog } from "~/lib/server/profiles/RaidCatalog"
import { RaidInstanceCatalog } from "~/lib/server/profiles/RaidInstanceCatalog"
import ServerBungieClient from "~/services/bungie/ServerBungieClient"
import { protectedProcedure } from "../.."

export const updateProfile = protectedProcedure
    .input(
        z.object({
            destinyMembershipId: z.string(),
            data: z.object({
                pinnedActivityId: z.string().nullable().optional(),
                preferredEmblemHash: z.number().int().min(0).max(0xffffffff).nullable().optional(),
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
                tagLoadout: z
                    .object({
                        raidId: z.number().int().positive(),
                        category: z.number().int().positive().max(0b111111),
                        loadout: z
                            .object({
                                url: z.string().max(DimLoadoutLink.MAX_LENGTH),
                                note: z.string().max(RaidTagLoadouts.MAX_NOTE_LENGTH).optional()
                            })
                            .nullable()
                    })
                    .optional()
            })
        })
    )
    .mutation(async ({ input, ctx }) => {
        const updated = await new ProfileSettings(
            ctx.prisma,
            new EmblemCatalog(new ServerBungieClient({ timeout: 10000 })),
            new RaidInstanceCatalog(),
            new RaidTags(ELEVATED_DIFFICULTIES),
            new RaidCatalog()
        ).update(ctx.session.user.profiles, input.destinyMembershipId, input.data)

        if (updated.vanity) {
            revalidatePath(`/user/${updated.vanity}`)
        }
        revalidatePath(`/profile/${updated.destinyMembershipId}`)

        return updated
    })
