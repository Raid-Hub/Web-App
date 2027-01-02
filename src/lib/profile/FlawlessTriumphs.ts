import { RaidTags } from "~/lib/profile/RaidTags"
import { TriumphRecords, type TriumphRecordsResponse } from "~/lib/profile/TriumphRecords"
import { type RaidHubInstanceForPlayer } from "~/services/raidhub/types"

/** Bungie record hash of each raid's flawless triumph, keyed by RaidHub activity id. */
const RECORDS: Readonly<Record<number, number>> = {
    4: 380332968,
    5: 2925485370,
    6: 3292013042,
    7: 1522774125,
    8: 3560923614,
    9: 2750088202,
    10: 4019717242,
    11: 1360511082,
    12: 397062446,
    13: 2572383496,
    14: 3553593767,
    15: 2730634807,
    16: 3730746991
}

export class FlawlessTriumphs {
    /** Activity ids whose flawless triumph the player holds; null when the records are private. */
    static earned(response: TriumphRecordsResponse): ReadonlySet<number> | null {
        const records = TriumphRecords.from(response)
        if (!records) return null

        return new Set(
            Object.entries(RECORDS)
                .filter(([, hash]) => records.isEarned(hash))
                .map(([activityId]) => Number(activityId))
        )
    }

    /**
     * The clear to link for an earned triumph, from one raid's clears ordered oldest first. A null
     * flawless with a null fresh is a completed run with no deaths whose start is unknown.
     */
    static clear(activities: readonly RaidHubInstanceForPlayer[]) {
        const eligible = activities.filter(a => RaidTags.isEligible(a))

        return (
            eligible.find(a => a.flawless === true) ??
            eligible.find(a => a.flawless === null && a.fresh === null) ??
            null
        )
    }
}
