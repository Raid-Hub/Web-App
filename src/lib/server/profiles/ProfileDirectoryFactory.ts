import { ELEVATED_DIFFICULTIES } from "~/lib/manifest/elevatedDifficulties"
import { ProfileBorders } from "~/lib/profile/ProfileBorders"
import { RaidTags } from "~/lib/profile/RaidTags"
import { type PrismaClientWithExtensions } from "~/lib/server/prisma"
import { CachedProfileBorderUnlocks } from "./CachedProfileBorderUnlocks"
import { PlayerHistoryCatalog } from "./PlayerHistoryCatalog"
import { ProfileBorderUnlocks } from "./ProfileBorderUnlocks"
import { ProfileDirectory } from "./ProfileDirectory"

/** Wires ProfileDirectory to the cached border unlocks for the lookup procedure and server rendering. */
export class ProfileDirectoryFactory {
    static create(prisma: PrismaClientWithExtensions) {
        return new ProfileDirectory(
            prisma,
            new CachedProfileBorderUnlocks(
                new ProfileBorderUnlocks(
                    new PlayerHistoryCatalog(),
                    new ProfileBorders(new RaidTags(ELEVATED_DIFFICULTIES))
                )
            )
        )
    }
}
