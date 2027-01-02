import { describe, expect, test } from "bun:test"
import { type RaidHubRaidSeal } from "~/services/raidhub/types"
import { RaidSeals } from "./RaidSeals"
import { TriumphRecords, type TriumphRecordsResponse } from "./TriumphRecords"

const seal = (overrides: Partial<RaidHubRaidSeal> = {}): RaidHubRaidSeal => ({
    key: "crotas-end",
    activityIds: [13],
    recordHash: 1,
    title: "Swordbearer",
    icon: "/icon.png",
    legacy: false,
    triumphs: [10, 11],
    otherTriumphs: [],
    ...overrides
})

const records = (profile: Record<number, number>, ...characters: Record<number, number>[]) => {
    const scope = (states: Record<number, number>) =>
        Object.fromEntries(Object.entries(states).map(([hash, state]) => [hash, { state }]))

    return TriumphRecords.from({
        profileRecords: { data: { records: scope(profile) } },
        characterRecords: {
            data: Object.fromEntries(characters.map((c, i) => [i, { records: scope(c) }]))
        }
    } as unknown as TriumphRecordsResponse)!
}

describe("RaidSeals", () => {
    test("a seal Bungie files per character is still earned", () => {
        const [result] = RaidSeals.evaluate([seal()], records({}, { 1: 67 }))

        expect(result.status).toBe("earned")
    })

    test("triumphs done on different characters add up", () => {
        const [result] = RaidSeals.evaluate([seal()], records({}, { 10: 0, 11: 4 }, { 11: 0 }))

        expect(result.done).toBe(2)
    })

    test("progress counts towards what the seal needs, not every triumph it lists", () => {
        const sealRecord = {
            profileRecords: {
                data: {
                    records: {
                        1: { state: 4, objectives: [{ progress: 1, completionValue: 1 }] }
                    }
                }
            }
        } as unknown as TriumphRecordsResponse

        const [result] = RaidSeals.evaluate([seal()], TriumphRecords.from(sealRecord)!)

        expect([result.done, result.total]).toEqual([1, 1])
    })

    test("a missed legacy seal is not offered as still earnable", () => {
        const [result] = RaidSeals.evaluate([seal({ legacy: true })], records({ 1: 4 }))

        expect(result.status).toBe("unavailable")
    })

    test("a missed legacy seal does not stop a full set, but a held one counts", () => {
        const definitions = [seal({ legacy: true }), seal({ recordHash: 2 })]
        const missed = RaidSeals.evaluate(definitions, records({ 1: 4, 2: 67 }))
        const held = RaidSeals.evaluate(definitions, records({ 1: 67, 2: 67 }))

        expect(RaidSeals.count(missed)).toEqual({ earned: 1, total: 1 })
        expect(RaidSeals.count(held)).toEqual({ earned: 2, total: 2 })
    })

    test("a triumph the game hides does not make a seal look unfinished", () => {
        const [result] = RaidSeals.evaluate([seal()], records({ 10: 0, 11: 20 }))

        expect([result.done, result.total]).toEqual([1, 1])
    })
})
