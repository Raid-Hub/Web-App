import { describe, expect, test } from "bun:test"
import { CompactAge } from "./CompactAge"

const seconds = (value: number) => value * 1000

describe("CompactAge.measure", () => {
    test("stays in seconds through 100 and moves to minutes at 101, so a fresh clear never reads as 1m ago", () => {
        expect(CompactAge.measure(seconds(100))).toEqual({ unit: "seconds", count: 100 })
        expect(CompactAge.measure(seconds(101))).toEqual({ unit: "minutes", count: 1 })
    })

    test("keeps minutes through 60 and hours through 48 before the next unit takes over", () => {
        expect(CompactAge.measure(seconds(60 * 60))).toEqual({ unit: "minutes", count: 60 })
        expect(CompactAge.measure(seconds(61 * 60))).toEqual({ unit: "hours", count: 1 })
        expect(CompactAge.measure(seconds(48 * 3600))).toEqual({ unit: "hours", count: 48 })
        expect(CompactAge.measure(seconds(49 * 3600))).toEqual({ unit: "days", count: 2 })
    })

    test("keeps days through 28, then weeks, then years with the leftover weeks as separate numbers", () => {
        expect(CompactAge.measure(seconds(28 * 86400))).toEqual({ unit: "days", count: 28 })
        expect(CompactAge.measure(seconds(29 * 86400))).toEqual({ unit: "weeks", count: 4 })
        expect(CompactAge.measure(seconds(400 * 86400))).toEqual({
            unit: "yearsWeeks",
            years: 1,
            weeks: 5
        })
    })
})
