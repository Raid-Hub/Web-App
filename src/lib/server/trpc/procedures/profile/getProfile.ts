import { z } from "zod"
import { ELEVATED_DIFFICULTIES } from "~/lib/manifest/elevatedDifficulties"
import { ProfileBorders } from "~/lib/profile/ProfileBorders"
import { RaidTags } from "~/lib/profile/RaidTags"
import { CachedProfileBorderUnlocks } from "~/lib/server/profiles/CachedProfileBorderUnlocks"
import { PlayerHistoryCatalog } from "~/lib/server/profiles/PlayerHistoryCatalog"
import { ProfileBorderUnlocks } from "~/lib/server/profiles/ProfileBorderUnlocks"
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
    .query(({ input, ctx }) =>
        new ProfileDirectory(
            ctx.prisma,
            new CachedProfileBorderUnlocks(
                new ProfileBorderUnlocks(
                    new PlayerHistoryCatalog(),
                    new ProfileBorders(new RaidTags(ELEVATED_DIFFICULTIES))
                )
            )
        ).findUnique(input)
    )
