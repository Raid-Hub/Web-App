import { TRPCError } from "@trpc/server"
import { type PrismaClientWithExtensions } from "~/lib/server/prisma"
import { type EmblemCatalog } from "./EmblemCatalog"

export type ProfileSettingsInput = {
    pinnedActivityId?: string | null
    /** null clears the choice; undefined leaves it unchanged. */
    preferredEmblemHash?: number | null
}

/** The one place a signed-in owner's choices about their own profile are validated and written. */
export class ProfileSettings {
    constructor(
        private readonly prisma: PrismaClientWithExtensions,
        private readonly emblems: EmblemCatalog
    ) {}

    async update(
        ownedProfiles: readonly { destinyMembershipId: string }[],
        destinyMembershipId: string,
        data: ProfileSettingsInput
    ) {
        if (!ownedProfiles.some(p => p.destinyMembershipId === destinyMembershipId)) {
            throw new TRPCError({
                code: "FORBIDDEN",
                message: "You do not have access to this profile."
            })
        }

        if (typeof data.preferredEmblemHash === "number") {
            await this.emblems.assertEmblem(data.preferredEmblemHash)
        }

        return this.prisma.profile.update({
            where: { destinyMembershipId },
            data: {
                pinnedActivityId: data.pinnedActivityId,
                preferredEmblemHash:
                    data.preferredEmblemHash === undefined || data.preferredEmblemHash === null
                        ? data.preferredEmblemHash
                        : String(data.preferredEmblemHash)
            }
        })
    }
}
