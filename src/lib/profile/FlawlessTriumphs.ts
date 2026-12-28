import type { DestinyProfileResponse } from "bungie-net-core/models/Destiny/Responses/DestinyProfileResponse"
import { RaidTags } from "~/lib/profile/RaidTags"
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

const RECORD_REDEEMED = 1
const OBJECTIVE_NOT_COMPLETED = 4

export type TriumphRecords = Pick<
    DestinyProfileResponse<[900]>,
    "profileRecords" | "characterRecords"
>

export class FlawlessTriumphs {
    /** Activity ids whose flawless triumph the player holds; null when the records are private. */
    static earned({
        profileRecords,
        characterRecords
    }: TriumphRecords): ReadonlySet<number> | null {
        if (!profileRecords?.data) return null

        const scopes = [
            profileRecords.data.records,
            ...Object.values(characterRecords?.data ?? {}).map(c => c.records)
        ]

        return new Set(
            Object.entries(RECORDS)
                .filter(([, hash]) =>
                    scopes.some(records => {
                        const record = records?.[hash]
                        // Retired raids report a claimed record as not completed
                        return (
                            !!record &&
                            (!!(record.state & RECORD_REDEEMED) ||
                                !(record.state & OBJECTIVE_NOT_COMPLETED))
                        )
                    })
                )
                .map(([activityId]) => Number(activityId))
        )
    }

    /**
     * Drops flawless from clears of a raid whose triumph the player does not hold. Clears are left
     * alone when the records are unavailable or the raid has no triumph.
     */
    static confirm(
        activities: readonly RaidHubInstanceForPlayer[],
        earned: ReadonlySet<number> | null | undefined
    ) {
        return activities.map(a =>
            earned && a.flawless && a.activityId in RECORDS && !earned.has(a.activityId)
                ? { ...a, flawless: false }
                : a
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
