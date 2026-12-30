import { describe, expect, test } from "bun:test"
import { type RaidHubInstanceExtended } from "~/services/raidhub/types"
import { mergeRaidHubInstances } from "./merge-instances"

const player = (
    membershipId: string,
    extras: { isExcludedTaxi?: boolean; completed?: boolean } = {}
) =>
    ({
        playerInfo: { membershipId },
        completed: extras.completed ?? true,
        isFirstClear: false,
        isExcludedTaxi: extras.isExcludedTaxi ?? false,
        sherpas: 0,
        timePlayedSeconds: 600,
        characters: []
    }) as unknown as RaidHubInstanceExtended["players"][number]

const instance = (
    instanceId: string,
    players: RaidHubInstanceExtended["players"]
): RaidHubInstanceExtended =>
    ({
        instanceId,
        hash: 1,
        activityId: 1,
        versionId: 1,
        completed: true,
        duration: 600,
        dateStarted: "2024-01-10T10:00:00.000Z",
        dateCompleted: "2024-01-10T10:10:00.000Z",
        playerCount: players.filter(p => p.isExcludedTaxi !== true).length,
        skullHashes: [],
        score: 0,
        season: 1,
        platformType: 3,
        isDayOne: false,
        isContest: false,
        isWeekOne: false,
        isBlacklisted: false,
        flawless: false,
        fresh: true,
        metadata: { activityName: "Raid", versionName: "Normal" },
        players
    }) as unknown as RaidHubInstanceExtended

describe("mergeRaidHubInstances", () => {
    test("a session spanning a surge change keeps the modifiers of every segment", () => {
        const segment = (id: string, modifierHashes: number[] | null) => ({
            ...instance(id, [player("finisher")]),
            modifierHashes
        })

        const { merged } = mergeRaidHubInstances(
            [segment("1", [1, 2]), segment("2", null), segment("3", [2, 3])],
            "multi"
        )

        expect(merged.modifierHashes).toEqual([1, 2, 3])
        expect(
            mergeRaidHubInstances([segment("1", null), segment("2", null)], "multi").merged
                .modifierHashes
        ).toBeNull()
    })

    test("an excluded taxi stays on the merged players with the flag, and playerCount leaves them out", () => {
        const { merged } = mergeRaidHubInstances(
            [
                instance("1", [player("finisher"), player("taxi", { isExcludedTaxi: true })]),
                instance("2", [player("finisher"), player("taxi", { isExcludedTaxi: true })])
            ],
            "multi"
        )

        expect(merged.players.map(p => p.playerInfo.membershipId).sort()).toEqual([
            "finisher",
            "taxi"
        ])
        expect(merged.players.find(p => p.playerInfo.membershipId === "taxi")?.isExcludedTaxi).toBe(
            true
        )
        expect(merged.playerCount).toBe(1)
    })

    test("a player who was a taxi in one segment and a teammate in another counts as a teammate", () => {
        const { merged } = mergeRaidHubInstances(
            [
                instance("1", [player("finisher"), player("flex", { isExcludedTaxi: true })]),
                instance("2", [player("finisher"), player("flex")])
            ],
            "multi"
        )

        expect(merged.players.find(p => p.playerInfo.membershipId === "flex")?.isExcludedTaxi).toBe(
            false
        )
        expect(merged.playerCount).toBe(2)
    })
})
