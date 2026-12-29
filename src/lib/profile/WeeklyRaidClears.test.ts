import { describe, expect, test } from "bun:test"
import {
    countWeeklyRaidClears,
    weeklyResetStart,
    type WeeklyRaidCharacterHistory
} from "./WeeklyRaidClears"

const history = (
    characterId: string,
    classHash: number,
    activities: WeeklyRaidCharacterHistory["activities"]
): WeeklyRaidCharacterHistory => ({ characterId, classHash, activities })

const activity = (referenceId: number, period: string, completed: number) => ({
    period,
    activityDetails: { referenceId },
    values: { completed: { basic: { value: completed } } }
})

describe("weekly raid clears", () => {
    test("uses Tuesday at 17:00 UTC as reset, including before and after the weekly reset", () => {
        expect(weeklyResetStart(new Date("2025-05-20T16:59:59.999Z")).toISOString()).toBe(
            "2025-05-13T17:00:00.000Z"
        )
        expect(weeklyResetStart(new Date("2025-05-20T17:00:00.000Z")).toISOString()).toBe(
            "2025-05-20T17:00:00.000Z"
        )
    })

    test("counts only this week's completed runs of the matching raid for each character", () => {
        const now = new Date("2025-05-21T12:00:00.000Z")
        const counts = countWeeklyRaidClears(
            [
                history("titan", 3655393761, [
                    activity(100, "2025-05-20T17:00:00.000Z", 1),
                    activity(100, "2025-05-21T11:00:00.000Z", 1),
                    activity(100, "2025-05-21T11:30:00.000Z", 0),
                    activity(200, "2025-05-21T11:45:00.000Z", 1),
                    activity(100, "2025-05-20T16:59:59.999Z", 1),
                    activity(100, "2025-05-21T12:00:00.001Z", 1)
                ]),
                history("hunter", 671679327, [activity(200, "2025-05-21T10:00:00.000Z", 1)])
            ],
            [100, 200],
            now
        )

        expect(counts.get(100)).toEqual([
            { characterId: "titan", classHash: 3655393761, clears: 2 },
            { characterId: "hunter", classHash: 671679327, clears: 0 }
        ])
        expect(counts.get(200)).toEqual([
            { characterId: "titan", classHash: 3655393761, clears: 1 },
            { characterId: "hunter", classHash: 671679327, clears: 1 }
        ])
    })
})
