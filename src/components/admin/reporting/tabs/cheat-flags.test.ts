import { describe, expect, it } from "bun:test"
import { getCheatCheckReasonsFromBitmask } from "./cheat-flags"

describe("getCheatCheckReasonsFromBitmask", () => {
    it("names bit 47 PlayerHeavyAmmoKills, not the generic 'Bit 47' the old table showed", () => {
        expect(getCheatCheckReasonsFromBitmask((BigInt(1) << BigInt(47)).toString())).toEqual([
            "Player Heavy Ammo Kills"
        ])
    })

    it("names the low bits, which the old table dropped and rendered as Unspecified", () => {
        expect(getCheatCheckReasonsFromBitmask("1")).toEqual(["Manual"])
        expect(getCheatCheckReasonsFromBitmask((BigInt(1) << BigInt(33)).toString())).toEqual([
            "Pantheon"
        ])
    })

    it("lists every set bit in ascending bit order", () => {
        const mask = (BigInt(1) << BigInt(62)) | (BigInt(1) << BigInt(53)) | BigInt(2)
        expect(getCheatCheckReasonsFromBitmask(mask.toString())).toEqual([
            "Leviathan",
            "Solo",
            "Too Few Players Checkpoint"
        ])
    })

    it("falls back to Unspecified for an empty mask or an unnamed bit", () => {
        expect(getCheatCheckReasonsFromBitmask("0")).toEqual(["Unspecified"])
        expect(getCheatCheckReasonsFromBitmask((BigInt(1) << BigInt(63)).toString())).toEqual([
            "Unspecified"
        ])
    })
})
