import { revalidateTag, unstable_cache } from "next/cache"
import { type ProfileBorderId } from "~/lib/profile/ProfileBorders"
import { type BorderUnlockReader } from "./ProfileBorderUnlocks"

/** Public profile reads must not walk a player's history on every view, so their unlocks are kept for a few minutes. A failed read rejects inside the cache and is never stored. */
export class CachedProfileBorderUnlocks implements BorderUnlockReader {
    static readonly REVALIDATE_SECONDS = 300

    constructor(private readonly source: BorderUnlockReader) {}

    static tag(membershipId: string) {
        return `profile-border-unlocks:${membershipId}`
    }

    static invalidate(membershipId: string) {
        revalidateTag(CachedProfileBorderUnlocks.tag(membershipId), { expire: 0 })
    }

    forPlayer(membershipId: string): Promise<ProfileBorderId[]> {
        return unstable_cache(
            () => this.source.forPlayer(membershipId),
            ["profile-border-unlocks", membershipId],
            {
                revalidate: CachedProfileBorderUnlocks.REVALIDATE_SECONDS,
                tags: [CachedProfileBorderUnlocks.tag(membershipId)]
            }
        )()
    }
}
