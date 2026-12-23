import { z } from "zod"

/** Raid id to tag category to the instance id the owner chose for that tag. */
export type RaidTagOverrideMap = Readonly<Record<string, Readonly<Record<string, string>>>>

const digits = z.string().regex(/^\d+$/)
const schema = z.record(digits, z.record(digits, digits))

export class RaidTagOverrides {
    /** A stored value that no longer parses reads as no choices, so a public page never errors on it. */
    static parse(stored: string | null): RaidTagOverrideMap {
        if (stored === null) return {}
        try {
            const parsed = schema.safeParse(JSON.parse(stored))
            return parsed.success ? parsed.data : {}
        } catch {
            return {}
        }
    }

    /** Returns null when nothing is left, so the column goes back to its default. */
    static serializeWith(
        current: RaidTagOverrideMap,
        change: { raidId: number; category: number; instanceId: string | null }
    ): string | null {
        const raidKey = String(change.raidId)
        const categoryKey = String(change.category)
        const raid: Record<string, string> = { ...current[raidKey] }
        if (change.instanceId === null) delete raid[categoryKey]
        else raid[categoryKey] = change.instanceId

        const next: Record<string, Readonly<Record<string, string>>> = {
            ...current,
            [raidKey]: raid
        }
        if (Object.keys(raid).length === 0) delete next[raidKey]

        return Object.keys(next).length === 0 ? null : JSON.stringify(next)
    }
}
