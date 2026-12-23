import { z } from "zod"
import { DimLoadoutLink } from "./DimLoadoutLink"

export type InstanceLoadout = { readonly url: string; readonly note?: string }

/** Instance id to the DIM loadout the owner attached to the run they played in it. */
export type InstanceLoadoutMap = Readonly<Record<string, InstanceLoadout>>

const instanceId = z.string().regex(/^\d{1,19}$/)
const stored = z.record(instanceId, z.unknown())
const entry = z.object({ url: z.string(), note: z.string().optional() })

// Control characters and bidirectional overrides can make a plain-text note read as something it is not.
const HIDDEN_CHARACTERS = /[\p{Cc}\u202A-\u202E\u2066-\u2069]/u

export class InstanceLoadouts {
    static readonly MAX_NOTE_LENGTH = 140
    static readonly MAX_PER_PROFILE = 50

    /** The trimmed note, undefined when there is none, and null when it is too long or holds hidden characters. */
    static normalizeNote(raw: string | undefined): string | undefined | null {
        const note = raw?.trim()
        if (!note) return undefined
        if (note.length > InstanceLoadouts.MAX_NOTE_LENGTH || HIDDEN_CHARACTERS.test(note)) {
            return null
        }
        return note
    }

    /**
     * A stored value that no longer parses reads as no loadouts, and an entry whose link fails
     * DimLoadoutLink is dropped on its own, so a public page never links to an unchecked URL.
     * Entries in the earlier raid and tag shape do not match an entry and are dropped.
     */
    static parse(raw: string | null): InstanceLoadoutMap {
        if (raw === null) return {}

        let json: unknown
        try {
            json = JSON.parse(raw)
        } catch {
            return {}
        }
        const shape = stored.safeParse(json)
        if (!shape.success) return {}

        const result: Record<string, InstanceLoadout> = {}
        for (const [id, value] of Object.entries(shape.data)) {
            const parsed = entry.safeParse(value)
            if (!parsed.success) continue
            const url = DimLoadoutLink.normalize(parsed.data.url)
            if (url === null) continue
            const note = InstanceLoadouts.normalizeNote(parsed.data.note) ?? undefined
            result[id] = note === undefined ? { url } : { url, note }
        }
        return result
    }

    /** Returns null when nothing is left, so the column goes back to its default. */
    static serializeWith(
        current: InstanceLoadoutMap,
        change: { instanceId: string; loadout: InstanceLoadout | null }
    ): string | null {
        const next: Record<string, InstanceLoadout> = { ...current }
        if (change.loadout === null) delete next[change.instanceId]
        else next[change.instanceId] = change.loadout

        return Object.keys(next).length === 0 ? null : JSON.stringify(next)
    }
}
