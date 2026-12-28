import { describe, expect, test } from "bun:test"
import { type RaidHubPlayerProfileResponse } from "~/services/raidhub/types"
import { SherpaRank } from "./SherpaRank"

const ranked = (sherpasRank: number | null) =>
    ({ stats: { activity: { 9: { sherpasRank } } } }) as unknown as RaidHubPlayerProfileResponse

describe("SherpaRank.best", () => {
    test("rank 500 earns a badge and rank 501 does not", () => {
        expect(SherpaRank.best([ranked(500)], 9)).toBe(500)
        expect(SherpaRank.best([ranked(501)], 9)).toBeNull()
    })

    test("linked accounts show the best rank, ignoring unranked ones", () => {
        expect(SherpaRank.best([ranked(null), ranked(40), ranked(7)], 9)).toBe(7)
    })

    test("a raid with no stats has no badge", () => {
        expect(SherpaRank.best([ranked(1)], 4)).toBeNull()
    })
})
