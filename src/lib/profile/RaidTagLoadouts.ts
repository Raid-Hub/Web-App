import { z } from "zod"
import { DimLoadoutLink } from "./DimLoadoutLink"

export type TagLoadout = { readonly url: string; readonly note?: string }

/** Raid id to tag category to the DIM loadout the owner attached to that tag. */
export type RaidTagLoadoutMap = Readonly<Record<string, Readonly<Record<string, TagLoadout>>>>

const digits = z.string().regex(/^\d+$/)
const stored = z.record(digits, z.record(digits, z.unknown()))
const entry = z.object({ url: z.string(), note: z.string().optional() })

// Control characters and bidirectional overrides can make a plain-text note read as something it is not.
const HIDDEN_CHARACTERS = /[\p{Cc}\u202A-\u202E\u2066-\u2069]/u

export class RaidTagLoadouts {
    static readonly MAX_NOTE_LENGTH = 140

    /** The trimmed note, undefined when there is none, and null when it is too long or holds hidden characters. */
    static normalizeNote(raw: string | undefined): string | undefined | null {
        const note = raw?.trim()
        if (!note) return undefined
        if (note.length > RaidTagLoadouts.MAX_NOTE_LENGTH || HIDDEN_CHARACTERS.test(note)) {
            return null
        }
        return note
    }

    /**
     * A stored value that no longer parses reads as no loadouts, and an entry whose link fails
     * DimLoadoutLink is dropped on its own, so a public page never links to an unchecked URL.
     */
    static parse(raw: string | null): RaidTagLoadoutMap {
        if (raw === null) return {}

        let json: unknown
        try {
            json = JSON.parse(raw)
        } catch {
            return {}
        }
        const shape = stored.safeParse(json)
        if (!shape.success) return {}

        const result: Record<string, Record<string, TagLoadout>> = {}
        for (const [raidId, categories] of Object.entries(shape.data)) {
            for (const [category, value] of Object.entries(categories)) {
                const parsed = entry.safeParse(value)
                if (!parsed.success) continue
                const url = DimLoadoutLink.normalize(parsed.data.url)
                if (url === null) continue
                const note = RaidTagLoadouts.normalizeNote(parsed.data.note) ?? undefined
                ;(result[raidId] ??= {})[category] = note === undefined ? { url } : { url, note }
            }
        }
        return result
    }

    /** Returns null when nothing is left, so the column goes back to its default. */
    static serializeWith(
        current: RaidTagLoadoutMap,
        change: { raidId: number; category: number; loadout: TagLoadout | null }
    ): string | null {
        const raidKey = String(change.raidId)
        const categoryKey = String(change.category)
        const raid: Record<string, TagLoadout> = { ...current[raidKey] }
        if (change.loadout === null) delete raid[categoryKey]
        else raid[categoryKey] = change.loadout

        const next: Record<string, Readonly<Record<string, TagLoadout>>> = {
            ...current,
            [raidKey]: raid
        }
        if (Object.keys(raid).length === 0) delete next[raidKey]

        return Object.keys(next).length === 0 ? null : JSON.stringify(next)
    }
}
