import { describe, expect, test } from "bun:test"
import type { DestinyObjectiveDefinition, DestinyRecordDefinition } from "bungie-net-core/models"
import { TriumphDefinitions } from "./TriumphDefinitions"

const records = {
    11: {
        displayProperties: { name: "Abyss", description: "", icon: "" },
        objectiveHashes: [20],
        intervalInfo: { intervalObjectives: [{ intervalObjectiveHash: 21 }] }
    }
} as unknown as Record<number, DestinyRecordDefinition>

const objectives = {
    20: { progressDescription: "Abyss encounter completed" },
    21: { progressDescription: "Kills" }
} as unknown as Record<number, DestinyObjectiveDefinition>

describe("TriumphDefinitions", () => {
    test("an interval triumph keeps its labels, without repeating that they are completed", () => {
        const result = TriumphDefinitions.from([11], records, objectives)

        expect(result[11].objectives).toEqual({ 20: "Abyss", 21: "Kills" })
    })

    test("a triumph Bungie no longer defines is left out instead of breaking the list", () => {
        expect(Object.keys(TriumphDefinitions.from([11, 12], records, objectives))).toEqual(["11"])
    })
})
