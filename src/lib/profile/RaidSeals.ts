import { type TriumphRecords } from "~/lib/profile/TriumphRecords"

export interface RaidSealDefinition {
    key: string
    /** RaidHub activities the seal covers; the first one names it. */
    activityIds: number[]
    recordHash: number
    title: string
    icon: string
    legacy: boolean
    triumphs: number[]
    otherTriumphs: number[]
}

export interface RaidSeal extends RaidSealDefinition {
    status: "earned" | "unearned" | "unavailable"
    done: number
    total: number
}

export class RaidSeals {
    static evaluate(
        definitions: readonly RaidSealDefinition[],
        records: TriumphRecords
    ): RaidSeal[] {
        return definitions.map(definition => ({
            ...definition,
            status: records.isEarned(definition.recordHash)
                ? "earned"
                : definition.legacy
                  ? "unavailable"
                  : "unearned",
            ...RaidSeals.progress(definition, records)
        }))
    }

    /** A seal can need fewer triumphs than it lists, so its own record says how many. */
    private static progress(definition: RaidSealDefinition, records: TriumphRecords) {
        const [objective] = records.objectives(definition.recordHash)
        if (objective) {
            return {
                done: Math.min(objective.progress ?? 0, objective.completionValue),
                total: objective.completionValue
            }
        }

        const visible = definition.triumphs.filter(hash => !records.isHidden(hash))
        return {
            done: visible.filter(hash => records.isEarned(hash)).length,
            total: visible.length
        }
    }

    /** A seal that can no longer be earned only counts for the players who hold it. */
    static count(seals: readonly RaidSeal[]) {
        return {
            earned: seals.filter(seal => seal.status === "earned").length,
            total: seals.filter(seal => seal.status !== "unavailable").length
        }
    }
}
