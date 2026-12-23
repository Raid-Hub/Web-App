import { type PrismaClientWithExtensions } from "~/lib/server/prisma"

export type ProfileLookup = { destinyMembershipId: string } | { vanity: string }

/** The one place the public profile lookup reads application data from. */
export class ProfileDirectory {
    constructor(private readonly prisma: PrismaClientWithExtensions) {}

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

        if (!data.user)
            return {
                ...data,
                connections: null
            }

        const {
            user: { accounts: connections, ...user },
            ...profile
        } = data

        return {
            ...profile,
            user,
            connections
        }
    }
}
