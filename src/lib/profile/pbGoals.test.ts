import { describe, expect, test } from "bun:test"
import { InstanceFactory } from "~/test/factories"
import { PbGoals } from "./pbGoals"

const ELEVATED = [3, 4]

describe("PbGoals.parseTime", () => {
    test("reads m:ss and h:mm:ss as seconds", () => {
        expect(PbGoals.parseTime("19:30")).toBe(1170)
        expect(PbGoals.parseTime("1:05:09")).toBe(3909)
    })

    test("rejects text that would silently become a wrong goal", () => {
        for (const text of ["", "90", "1:75", "0:00", "abc", "1:2:3", "1:60:00", "-5:00"]) {
            expect(PbGoals.parseTime(text)).toBeNull()
        }
    })

    test("formats back to the text the viewer typed", () => {
        expect(PbGoals.formatTime(1170)).toBe("19:30")
        expect(PbGoals.formatTime(3909)).toBe("1:05:09")
    })
})

describe("PbGoals.parse", () => {
    test("drops a malformed goal without losing the valid ones", () => {
        const parsed = PbGoals.parse({
            "1:master:6": 1500,
            "1:legend:6": 1500,
            "1:master:5": 1500,
            "2:normal:3": "fast",
            "3:normal:1": -4,
            "4:normal:2": 12.5
        })
        expect(parsed).toEqual({ "1:master:6": 1500 })
    })

    test("treats a non-object value as no goals", () => {
        for (const value of [null, 5, "x", [1, 2]]) expect(PbGoals.parse(value)).toEqual({})
    })
})

describe("PbGoals.bestMatching", () => {
    test("ignores clears at another fireteam size or tier so a duo time never meets a six-player goal", () => {
        const activities = [
            InstanceFactory.forPlayer({ fresh: true, playerCount: 2, versionId: 1, duration: 500 }),
            InstanceFactory.forPlayer({ fresh: true, playerCount: 6, versionId: 3, duration: 450 }),
            InstanceFactory.forPlayer({ fresh: true, playerCount: 6, versionId: 1, duration: 900 }),
            InstanceFactory.forPlayer({ fresh: true, playerCount: 6, versionId: 1, duration: 800 })
        ]
        expect(PbGoals.bestMatching(activities, { tier: "normal", size: 6 }, ELEVATED)).toBe(800)
        expect(PbGoals.bestMatching(activities, { tier: "master", size: 6 }, ELEVATED)).toBe(450)
        expect(PbGoals.bestMatching(activities, { tier: "master", size: 1 }, ELEVATED)).toBeNull()
    })

    test("skips non-fresh and incomplete clears", () => {
        const activities = [
            InstanceFactory.forPlayer({ fresh: false, playerCount: 6, duration: 300 }),
            InstanceFactory.forPlayer({
                fresh: true,
                playerCount: 6,
                duration: 200,
                player: { completed: false }
            })
        ]
        expect(PbGoals.bestMatching(activities, { tier: "normal", size: 6 }, ELEVATED)).toBeNull()
    })
})
