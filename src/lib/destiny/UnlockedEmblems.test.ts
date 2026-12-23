import { describe, expect, test } from "bun:test"
import { UnlockedEmblems } from "./UnlockedEmblems"

const collectibles = (states: Record<number, number>) => ({
    collectibles: Object.fromEntries(
        Object.entries(states).map(([hash, state]) => [hash, { state }])
    )
})

describe("UnlockedEmblems", () => {
    test("an emblem the player has not acquired is not offered, so a player cannot pick one they never earned", () => {
        const unlocked = UnlockedEmblems.collectibleHashes({
            profileCollectibles: {
                privacy: 1,
                data: { ...collectibles({ 10: 0, 11: 1 }), collectionBadgesComponent: {} }
            },
            characterCollectibles: { privacy: 1, data: {} }
        } as never)

        expect([...unlocked]).toEqual([10])
    })

    test("a character-scoped emblem counts as unlocked, so emblems stored per character are not dropped", () => {
        const unlocked = UnlockedEmblems.collectibleHashes({
            profileCollectibles: { privacy: 1, data: { ...collectibles({ 10: 1 }) } },
            characterCollectibles: {
                privacy: 1,
                data: { "1": collectibles({ 10: 0, 12: 4 }), "2": collectibles({ 13: 1 }) }
            }
        } as never)

        expect([...unlocked].sort()).toEqual([10, 12])
    })

    test("a private collection yields no unlocked emblems instead of throwing", () => {
        const unlocked = UnlockedEmblems.collectibleHashes({
            profileCollectibles: { privacy: 2 },
            characterCollectibles: { privacy: 2 }
        } as never)

        expect(unlocked.size).toBe(0)
    })
})
