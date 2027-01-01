import { describe, expect, test } from "bun:test"
import { parseClanLeaderboard } from "./clanLeaderboard"

const entry = { clan: { groupId: "1", name: "Clan", callSign: "C" } }

describe("parseClanLeaderboard", () => {
    test("reads entries from the paged response instead of returning the whole object", () => {
        const parsed = parseClanLeaderboard({ page: 3, count: 50, entries: [entry] }, 1)
        expect(parsed.entries).toEqual([entry] as never)
        expect(parsed.page).toBe(3)
        expect(parsed.paged).toBe(true)
    })

    test("treats a bare array as the entries instead of reading Array.prototype.entries", () => {
        const parsed = parseClanLeaderboard([entry], 2)
        expect(Array.isArray(parsed.entries)).toBe(true)
        expect(parsed.entries).toEqual([entry] as never)
        expect(parsed.page).toBe(2)
        expect(parsed.paged).toBe(false)
    })

    test("throws instead of returning a non-array as entries", () => {
        expect(() => parseClanLeaderboard({ page: 1, entries: "nope" }, 1)).toThrow(TypeError)
        expect(() => parseClanLeaderboard(null, 1)).toThrow(TypeError)
    })
})
