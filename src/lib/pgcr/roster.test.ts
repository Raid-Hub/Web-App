import { describe, expect, test } from "bun:test"
import { type RaidHubInstanceExtended } from "~/services/raidhub/types"
import { getMvpId, rankPlayers, teamPlayers } from "./roster"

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

    test("an excluded taxi is left off the team, so the run list does not count them as a player", () => {
        const taxi = {
            ...player("taxi", false, 0),
            isExcludedTaxi: true
        }
        const teammate = player("finisher", true, 10)

        expect(teamPlayers([taxi, teammate]).map(p => p.playerInfo.membershipId)).toEqual([
            "finisher"
        ])
    })

    test("a missing isExcludedTaxi stays on the team, so a stale API response still lists the player", () => {
        expect(
            teamPlayers([player("finisher", true, 10)]).map(p => p.playerInfo.membershipId)
        ).toEqual(["finisher"])
    })
})
