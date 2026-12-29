import { revalidateTag } from "next/cache"
import { type PrismaClientWithExtensions } from "~/lib/server/prisma"

/** Tags of the cached public profile lookup, which is read by membership id and by vanity. */
export class ProfileCache {
    static idTag(destinyMembershipId: string) {
        return `profile:${destinyMembershipId}`
    }

    static vanityTag(vanity: string) {
        return `profile-vanity:${vanity.toLowerCase()}`
    }

    static invalidate(profile: { destinyMembershipId: string; vanity: string | null }) {
        revalidateTag(ProfileCache.idTag(profile.destinyMembershipId), { expire: 0 })
        if (profile.vanity) {
            revalidateTag(ProfileCache.vanityTag(profile.vanity), { expire: 0 })
        }
    }

    static async invalidateOwnedBy(prisma: PrismaClientWithExtensions, userId: string) {
        const profiles = await prisma.profile.findMany({
            where: { bungieMembershipId: userId },
            select: { destinyMembershipId: true, vanity: true }
        })
        profiles.forEach(p => ProfileCache.invalidate(p))
    }
}
