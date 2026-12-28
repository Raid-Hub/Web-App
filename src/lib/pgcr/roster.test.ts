import { describe, expect, test } from "bun:test"
import { type RaidHubInstanceExtended } from "~/services/raidhub/types"
import { getMvpId, rankPlayers } from "./roster"

const player = (membershipId: string, completed: boolean, kills: number) =>
    ({
        completed,
        timePlayedSeconds: 1000,
        playerInfo: { membershipId },
        characters: [
            {
                startSeconds: 0,
                completed,
                score: 0,
                kills,
                deaths: 1,
                assists: 0,
                precisionKills: 0,
                superKills: 0,
                grenadeKills: 0,
                meleeKills: 0
            }
        ]
    }) as unknown as RaidHubInstanceExtended["players"][number]

describe("PGCR roster", () => {
    const ranked = rankPlayers([player("left", false, 900), player("finisher", true, 10)])

    test("a player who left is never ranked or named MVP above a finisher", () => {
        expect(getMvpId({ completed: true, playerCount: 3 }, ranked)).toBe("finisher")
    })

    test("duos get no MVP", () => {
        expect(getMvpId({ completed: true, playerCount: 2 }, ranked)).toBeNull()
    })
})
