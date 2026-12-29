import { describe, expect, test } from "bun:test"
import { InstanceFactory } from "~/test/factories"
import { countActivitiesByMonthDay } from "./monthlyBreakdown"

const completedAt = (year: number, month: number, day: number, hour = 12) =>
    new Date(year, month, day, hour).toISOString()

describe("countActivitiesByMonthDay", () => {
    test("activities from another month do not inflate daily raid totals", () => {
        const activities = [
            InstanceFactory.forPlayer({ dateCompleted: completedAt(2024, 0, 3) }),
            InstanceFactory.forPlayer({ dateCompleted: completedAt(2024, 0, 3, 18) }),
            InstanceFactory.forPlayer({ dateCompleted: completedAt(2024, 1, 3) })
        ]

        expect([...countActivitiesByMonthDay(activities, 2024, 0)]).toEqual([[3, 2]])
    })

    test("a failed attempt is not omitted from the daily raid total", () => {
        const activities = [
            InstanceFactory.forPlayer({ dateCompleted: completedAt(2024, 1, 29) }),
            InstanceFactory.forPlayer({
                dateCompleted: completedAt(2024, 1, 29, 18),
                player: { completed: false }
            })
        ]

        expect([...countActivitiesByMonthDay(activities, 2024, 1)]).toEqual([[29, 2]])
    })

    test("future-dated history does not inflate daily raid totals", () => {
        const activity = InstanceFactory.forPlayer({
            dateCompleted: completedAt(2999, 0, 3)
        })

        expect(countActivitiesByMonthDay([activity], 2999, 0).size).toBe(0)
    })
})
