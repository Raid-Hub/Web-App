import { ELEVATED_DIFFICULTIES } from "~/lib/manifest/elevatedDifficulties"
import { ProfileBorders } from "~/lib/profile/ProfileBorders"
import { RaidTags } from "~/lib/profile/RaidTags"
import { type PrismaClientWithExtensions } from "~/lib/server/prisma"
import ServerBungieClient from "~/services/bungie/ServerBungieClient"
import { EmblemCatalog } from "./EmblemCatalog"
import { PlayerHistoryCatalog } from "./PlayerHistoryCatalog"
import { ProfileBorderUnlocks } from "./ProfileBorderUnlocks"
import { ProfileSettings } from "./ProfileSettings"
import { RaidCatalog } from "./RaidCatalog"
import { RaidInstanceCatalog } from "./RaidInstanceCatalog"

/** Wires ProfileSettings to the real Bungie and RaidHub clients for the tRPC procedures. */
export class ProfileSettingsFactory {
    static create(prisma: PrismaClientWithExtensions) {
        const tags = new RaidTags(ELEVATED_DIFFICULTIES)
        return new ProfileSettings(
            prisma,
            new EmblemCatalog(new ServerBungieClient({ timeout: 10000 })),
            new RaidInstanceCatalog(),
            tags,
            new RaidCatalog(),
            new ProfileBorderUnlocks(new PlayerHistoryCatalog(), new ProfileBorders(tags))
        )
    }
}
