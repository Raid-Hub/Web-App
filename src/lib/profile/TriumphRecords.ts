import type { DestinyRecordComponent } from "bungie-net-core/models"
import type { DestinyProfileResponse } from "bungie-net-core/models/Destiny/Responses/DestinyProfileResponse"

const RECORD_REDEEMED = 1
const OBJECTIVE_NOT_COMPLETED = 4
const INVISIBLE = 16

export type TriumphRecordsResponse = Pick<
    DestinyProfileResponse<[900]>,
    "profileRecords" | "characterRecords"
>

/** One player's triumphs, whether Bungie files them under the account or a character. */
export class TriumphRecords {
    private constructor(
        private readonly scopes: readonly Partial<Record<number, DestinyRecordComponent>>[]
    ) {}

    /** Null when the records are private. */
    static from({ profileRecords, characterRecords }: TriumphRecordsResponse) {
        if (!profileRecords?.data) return null

        return new TriumphRecords([
            profileRecords.data.records,
            ...Object.values(characterRecords?.data ?? {}).map(c => c.records)
        ])
    }

    private find(hash: number) {
        return this.scopes.flatMap(records => records[hash] ?? [])
    }

    isEarned(hash: number) {
        return this.find(hash).some(
            // Retired raids report a claimed record as not completed
            record =>
                !!(record.state & RECORD_REDEEMED) || !(record.state & OBJECTIVE_NOT_COMPLETED)
        )
    }

    isHidden(hash: number) {
        const found = this.find(hash)
        return found.length > 0 && found.every(record => !!(record.state & INVISIBLE))
    }

    /** Objective progress from the character who is furthest along. */
    objectives(hash: number) {
        const lists = this.find(hash).map(
            record => record.objectives ?? record.intervalObjectives ?? []
        )
        const done = (list: (typeof lists)[number]) => list.filter(o => o.complete).length

        return lists.reduce<(typeof lists)[number]>(
            (best, list) => (!best.length || done(list) > done(best) ? list : best),
            []
        )
    }
}
