import { describe, expect, test } from "bun:test"
import { InstanceFactory } from "~/test/factories"
import { countClearsByMonthDay } from "./monthlyBreakdown"

const completedAt = (year: number, month: number, day: number, hour = 12) =>
    new Date(year, month, day, hour).toISOString()

describe("countClearsByMonthDay", () => {
    test("clears from another month do not inflate a day's count", () => {
        const activities = [
            InstanceFactory.forPlayer({ dateCompleted: completedAt(2024, 0, 3) }),
            InstanceFactory.forPlayer({ dateCompleted: completedAt(2024, 0, 3, 18) }),
            InstanceFactory.forPlayer({ dateCompleted: completedAt(2024, 1, 3) })
        ]

        expect([...countClearsByMonthDay(activities, 2024, 0)]).toEqual([[3, 2]])
    })

    test("a failed attempt is not counted as a clear", () => {
        const activities = [
            InstanceFactory.forPlayer({ dateCompleted: completedAt(2024, 1, 29) }),
            InstanceFactory.forPlayer({
                dateCompleted: completedAt(2024, 1, 29, 18),
                player: { completed: false }
            })
        ]

        expect([...countClearsByMonthDay(activities, 2024, 1)]).toEqual([[29, 1]])
    })

    test("future-dated history does not inflate a day's count", () => {
        const activity = InstanceFactory.forPlayer({
            dateCompleted: completedAt(2999, 0, 3)
        })

        expect(countClearsByMonthDay([activity], 2999, 0).size).toBe(0)
    })
})
