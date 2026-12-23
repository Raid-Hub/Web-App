import { TRPCError } from "@trpc/server"
import { DimLoadoutLink } from "~/lib/profile/DimLoadoutLink"
import { InstanceLoadouts } from "~/lib/profile/InstanceLoadouts"
import { type ProfileBorderId } from "~/lib/profile/ProfileBorders"
import { RaidTagOverrides } from "~/lib/profile/RaidTagOverrides"
import { type RaidTags } from "~/lib/profile/RaidTags"
import { type PrismaClientWithExtensions } from "~/lib/server/prisma"
import { type RaidHubInstanceForPlayer } from "~/services/raidhub/types"
import { type EmblemCatalog } from "./EmblemCatalog"
import { type ProfileBorderUnlocks } from "./ProfileBorderUnlocks"
import { type RaidInstanceCatalog } from "./RaidInstanceCatalog"

export type TagInstanceOverrideInput = {
    raidId: number
    /** The weight bitfield of the tag, as RaidTags reports it. */
    category: number
    /** null clears the choice for this tag. */
    instanceId: string | null
}

export type InstanceLoadoutInput = {
    instanceId: string
    /** null clears the loadout attached to this instance. */
    loadout: { url: string; note?: string } | null
}

export type ProfileSettingsInput = {
    pinnedActivityId?: string | null
    /** null clears the choice; undefined leaves it unchanged. */
    preferredEmblemHash?: number | null
    /** null clears the choice; undefined leaves it unchanged. */
    profileBorder?: ProfileBorderId | null
    /** Changes one tag's chosen instance; undefined leaves every choice unchanged. */
    tagInstanceOverride?: TagInstanceOverrideInput
    /** Changes the DIM loadout attached to one instance the profile's player was in; undefined leaves every loadout unchanged. */
    instanceLoadout?: InstanceLoadoutInput
}

/** The one place a signed-in owner's choices about their own profile are validated and written. */
export class ProfileSettings {
    constructor(
        private readonly prisma: PrismaClientWithExtensions,
        private readonly emblems: EmblemCatalog,
        private readonly instances: RaidInstanceCatalog,
        private readonly tags: RaidTags,
        private readonly borderUnlocks: ProfileBorderUnlocks
    ) {}

    /** The borders this owner's clears earn right now. */
    async unlockedBorders(
        ownedProfiles: readonly { destinyMembershipId: string }[],
        destinyMembershipId: string,
        raidHubToken?: string
    ) {
        this.assertOwns(ownedProfiles, destinyMembershipId)
        return this.borderUnlocks.forPlayer(destinyMembershipId, raidHubToken)
    }

    async update(
        ownedProfiles: readonly { destinyMembershipId: string }[],
        destinyMembershipId: string,
        data: ProfileSettingsInput,
        raidHubToken?: string
    ) {
        this.assertOwns(ownedProfiles, destinyMembershipId)

        if (typeof data.preferredEmblemHash === "number") {
            await this.emblems.assertEmblem(data.preferredEmblemHash)
        }

        if (typeof data.profileBorder === "string") {
            const unlocked = await this.borderUnlocks.forPlayer(destinyMembershipId, raidHubToken)
            if (!unlocked.includes(data.profileBorder)) {
                throw new TRPCError({
                    code: "BAD_REQUEST",
                    message: "You have not unlocked that border."
                })
            }
        }

        const tagInstanceOverrides =
            data.tagInstanceOverride === undefined
                ? undefined
                : await this.nextTagInstanceOverrides(destinyMembershipId, data.tagInstanceOverride)

        const tagLoadouts =
            data.instanceLoadout === undefined
                ? undefined
                : await this.nextInstanceLoadouts(destinyMembershipId, data.instanceLoadout)

        return this.prisma.profile.update({
            where: { destinyMembershipId },
            data: {
                pinnedActivityId: data.pinnedActivityId,
                preferredEmblemHash:
                    data.preferredEmblemHash === undefined || data.preferredEmblemHash === null
                        ? data.preferredEmblemHash
                        : String(data.preferredEmblemHash),
                profileBorder: data.profileBorder,
                tagInstanceOverrides,
                tagLoadouts
            }
        })
    }

    private assertOwns(
        ownedProfiles: readonly { destinyMembershipId: string }[],
        destinyMembershipId: string
    ) {
        if (!ownedProfiles.some(p => p.destinyMembershipId === destinyMembershipId)) {
            throw new TRPCError({
                code: "FORBIDDEN",
                message: "You do not have access to this profile."
            })
        }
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

    private async nextInstanceLoadouts(destinyMembershipId: string, change: InstanceLoadoutInput) {
        const stored = await this.prisma.profile.findUniqueOrThrow({
            where: { destinyMembershipId },
            select: { tagLoadouts: true }
        })
        const current = InstanceLoadouts.parse(stored.tagLoadouts)

        const loadout = change.loadout === null ? null : this.validLoadout(change.loadout)
        if (loadout !== null) {
            if (
                !(change.instanceId in current) &&
                Object.keys(current).length >= InstanceLoadouts.MAX_PER_PROFILE
            ) {
                throw new TRPCError({
                    code: "BAD_REQUEST",
                    message: `A profile can hold at most ${InstanceLoadouts.MAX_PER_PROFILE} loadouts. Remove one first.`
                })
            }
            await this.findWithPlayer(destinyMembershipId, change.instanceId)
        }

        return InstanceLoadouts.serializeWith(current, {
            instanceId: change.instanceId,
            loadout
        })
    }

    private validLoadout(input: { url: string; note?: string }) {
        const url = DimLoadoutLink.normalize(input.url)
        if (url === null) {
            throw new TRPCError({
                code: "BAD_REQUEST",
                message: "Use a DIM loadout share link from dim.gg or app.destinyitemmanager.com."
            })
        }

        const note = InstanceLoadouts.normalizeNote(input.note)
        if (note === null) {
            throw new TRPCError({
                code: "BAD_REQUEST",
                message: `A note is at most ${InstanceLoadouts.MAX_NOTE_LENGTH} characters of plain text.`
            })
        }

        return note === undefined ? { url } : { url, note }
    }

    private async findWithPlayer(destinyMembershipId: string, instanceId: string) {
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
        return { instance, player }
    }

    private async assertQualifies(
        destinyMembershipId: string,
        raidId: number,
        category: number,
        instanceId: string
    ) {
        const { instance, player } = await this.findWithPlayer(destinyMembershipId, instanceId)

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
