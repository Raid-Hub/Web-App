import { TRPCError } from "@trpc/server"
import { RaidTagOverrides } from "~/lib/profile/RaidTagOverrides"
import { type RaidTags } from "~/lib/profile/RaidTags"
import { type PrismaClientWithExtensions } from "~/lib/server/prisma"
import { type RaidHubInstanceForPlayer } from "~/services/raidhub/types"
import { type EmblemCatalog } from "./EmblemCatalog"
import { type RaidInstanceCatalog } from "./RaidInstanceCatalog"

export type TagInstanceOverrideInput = {
    raidId: number
    /** The weight bitfield of the tag, as RaidTags reports it. */
    category: number
    /** null clears the choice for this tag. */
    instanceId: string | null
}

export type ProfileSettingsInput = {
    pinnedActivityId?: string | null
    /** null clears the choice; undefined leaves it unchanged. */
    preferredEmblemHash?: number | null
    /** Changes one tag's chosen instance; undefined leaves every choice unchanged. */
    tagInstanceOverride?: TagInstanceOverrideInput
}

/** The one place a signed-in owner's choices about their own profile are validated and written. */
export class ProfileSettings {
    constructor(
        private readonly prisma: PrismaClientWithExtensions,
        private readonly emblems: EmblemCatalog,
        private readonly instances: RaidInstanceCatalog,
        private readonly tags: RaidTags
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

        const tagInstanceOverrides =
            data.tagInstanceOverride === undefined
                ? undefined
                : await this.nextTagInstanceOverrides(destinyMembershipId, data.tagInstanceOverride)

        return this.prisma.profile.update({
            where: { destinyMembershipId },
            data: {
                pinnedActivityId: data.pinnedActivityId,
                preferredEmblemHash:
                    data.preferredEmblemHash === undefined || data.preferredEmblemHash === null
                        ? data.preferredEmblemHash
                        : String(data.preferredEmblemHash),
                tagInstanceOverrides
            }
        })
    }

    private async nextTagInstanceOverrides(
        destinyMembershipId: string,
        change: TagInstanceOverrideInput
    ) {
        if (change.instanceId !== null) {
            await this.assertQualifies(
                destinyMembershipId,
                change.raidId,
                change.category,
                change.instanceId
            )
        }

        const stored = await this.prisma.profile.findUniqueOrThrow({
            where: { destinyMembershipId },
            select: { tagInstanceOverrides: true }
        })

        return RaidTagOverrides.serializeWith(
            RaidTagOverrides.parse(stored.tagInstanceOverrides),
            change
        )
    }

    private async assertQualifies(
        destinyMembershipId: string,
        raidId: number,
        category: number,
        instanceId: string
    ) {
        const instance = await this.instances.find(instanceId)
        if (!instance) {
            throw new TRPCError({ code: "BAD_REQUEST", message: "That instance does not exist." })
        }

        const player = instance.players.find(p => p.playerInfo.membershipId === destinyMembershipId)
        if (!player) {
            throw new TRPCError({
                code: "BAD_REQUEST",
                message: "This player is not in that instance."
            })
        }

        if (instance.isBlacklisted) {
            throw new TRPCError({
                code: "BAD_REQUEST",
                message: "That instance is blacklisted and cannot be used for a tag."
            })
        }

        const asPlayerClear: RaidHubInstanceForPlayer = { ...instance, player }
        if (instance.activityId !== raidId || !this.tags.qualifies(asPlayerClear, category)) {
            throw new TRPCError({
                code: "BAD_REQUEST",
                message: "That instance does not qualify for this tag."
            })
        }
    }
}
