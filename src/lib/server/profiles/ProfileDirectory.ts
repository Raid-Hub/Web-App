import { InstanceLoadouts } from "~/lib/profile/InstanceLoadouts"
import { ProfileBorders, type ProfileBorderId } from "~/lib/profile/ProfileBorders"
import { RaidTagOverrides } from "~/lib/profile/RaidTagOverrides"
import { type PrismaClientWithExtensions } from "~/lib/server/prisma"
import { type BorderUnlockReader } from "./ProfileBorderUnlocks"

export type ProfileLookup = { destinyMembershipId: string } | { vanity: string }

/** The one place the public profile lookup reads application data from. */
export class ProfileDirectory {
    constructor(
        private readonly prisma: PrismaClientWithExtensions,
        private readonly unlocks: BorderUnlockReader
    ) {}

    /** A stored value that is not a valid hash reads as no choice, so a public page never errors on it. */
    static parseEmblemHash(stored: string | null) {
        if (stored === null || !/^\d+$/.test(stored)) return null
        const hash = Number(stored)
        return hash <= 0xffffffff ? hash : null
    }

    /** A border reads as chosen only while it is in the catalog and the player's clears still earn it; an unreadable history reads as no border rather than failing the page. */
    private async chosenBorder(destinyMembershipId: string, stored: string | null) {
        const id = ProfileBorders.parse(stored)
        if (id === null) return null

        const unlocked: ProfileBorderId[] = await this.unlocks
            .forPlayer(destinyMembershipId)
            .catch(() => [])
        return unlocked.includes(id) ? id : null
    }

    async findUnique(lookup: ProfileLookup) {
        const data = await this.prisma.profile.findUnique({
            where: lookup,
            include: {
                user: {
                    select: {
                        badges: true,
                        name: true,
                        image: true,
                        accounts: {
                            select: {
                                provider: true,
                                displayName: true,
                                url: true
                            },
                            where: {
                                provider: {
                                    in: ["discord", "twitch", "twitter", "youtube", "speedrun"]
                                },
                                displayName: {
                                    not: null
                                }
                            }
                        }
                    }
                }
            }
        })

        if (!data) return null

        const { tagLoadouts: storedLoadouts, ...row } = data
        const preferredEmblemHash = ProfileDirectory.parseEmblemHash(data.preferredEmblemHash)
        const tagInstanceOverrides = RaidTagOverrides.parse(data.tagInstanceOverrides)
        const instanceLoadouts = InstanceLoadouts.parse(storedLoadouts)
        const profileBorder = await this.chosenBorder(data.destinyMembershipId, data.profileBorder)

        if (!row.user)
            return {
                ...row,
                preferredEmblemHash,
                tagInstanceOverrides,
                instanceLoadouts,
                profileBorder,
                connections: null
            }

        const {
            user: { accounts: connections, ...user },
            ...profile
        } = row

        return {
            ...profile,
            preferredEmblemHash,
            tagInstanceOverrides,
            instanceLoadouts,
            profileBorder,
            user,
            connections
        }
    }
}
