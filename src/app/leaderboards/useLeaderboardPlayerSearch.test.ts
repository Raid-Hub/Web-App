import { describe, expect, test } from "bun:test"
import { getLeaderboardPlayerPosition } from "./useLeaderboardPlayerSearch"

describe("getLeaderboardPlayerPosition", () => {
    test("finds the player's individual leaderboard position", () => {
        expect(
            getLeaderboardPlayerPosition(
                [
                    { position: 1, playerInfo: { membershipId: "first" } },
                    { position: 42, playerInfo: { membershipId: "target" } }
                ],
                "target"
            )
        ).toBe(42)
    })

    test("finds the player's team leaderboard position", () => {
        expect(
            getLeaderboardPlayerPosition(
                [
                    {
                        position: 8,
                        players: [{ membershipId: "teammate" }, { membershipId: "target" }]
                    }
                ],
                "target"
            )
        ).toBe(8)
    })

    test("returns no position when the player is not on the board", () => {
        expect(
            getLeaderboardPlayerPosition(
                [{ position: 1, playerInfo: { membershipId: "another-player" } }],
                "missing"
            )
        ).toBeUndefined()
    })
})
