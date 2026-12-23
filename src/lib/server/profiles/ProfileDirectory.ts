import { RaidTagLoadouts } from "~/lib/profile/RaidTagLoadouts"
import { RaidTagOverrides } from "~/lib/profile/RaidTagOverrides"
import { type PrismaClientWithExtensions } from "~/lib/server/prisma"

export type ProfileLookup = { destinyMembershipId: string } | { vanity: string }

/** The one place the public profile lookup reads application data from. */
export class ProfileDirectory {
    constructor(private readonly prisma: PrismaClientWithExtensions) {}

    /** A stored value that is not a valid hash reads as no choice, so a public page never errors on it. */
    static parseEmblemHash(stored: string | null) {
        if (stored === null || !/^\d+$/.test(stored)) return null
        const hash = Number(stored)
        return hash <= 0xffffffff ? hash : null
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

        const preferredEmblemHash = ProfileDirectory.parseEmblemHash(data.preferredEmblemHash)
        const tagInstanceOverrides = RaidTagOverrides.parse(data.tagInstanceOverrides)
        const tagLoadouts = RaidTagLoadouts.parse(data.tagLoadouts)

        if (!data.user)
            return {
                ...data,
                preferredEmblemHash,
                tagInstanceOverrides,
                tagLoadouts,
                connections: null
            }

        const {
            user: { accounts: connections, ...user },
            ...profile
        } = data

        return {
            ...profile,
            preferredEmblemHash,
            tagInstanceOverrides,
            tagLoadouts,
            user,
            connections
        }
    }
}
