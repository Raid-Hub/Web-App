import type { DestinyObjectiveDefinition, DestinyRecordDefinition } from "bungie-net-core/models"

export type TriumphDefinition = {
    name: string
    description: string
    icon: string | null
    objectives: Record<number, string>
}

// The checklist already says an objective is completed
const completedSuffix = / (encounter )?completed$/i

export class TriumphDefinitions {
    /** Keeps only the named triumphs, so Bungie's full tables are not held in memory. */
    static from(
        hashes: readonly number[],
        records: Record<number, DestinyRecordDefinition>,
        objectives: Record<number, DestinyObjectiveDefinition>
    ) {
        const result: Record<number, TriumphDefinition> = {}
        for (const hash of hashes) {
            const record = records[hash]
            if (!record) continue

            const objectiveHashes = [
                ...(record.objectiveHashes ?? []),
                ...(record.intervalInfo?.intervalObjectives ?? []).map(
                    interval => interval.intervalObjectiveHash
                )
            ]
            result[hash] = {
                name: record.displayProperties.name,
                description: record.displayProperties.description,
                icon: record.displayProperties.icon || null,
                objectives: Object.fromEntries(
                    objectiveHashes.map(objective => [
                        objective,
                        (objectives[objective]?.progressDescription ?? "").replace(
                            completedSuffix,
                            ""
                        )
                    ])
                )
            }
        }
        return result
    }
}
