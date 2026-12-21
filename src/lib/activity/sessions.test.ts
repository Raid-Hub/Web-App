import { describe, expect, test } from "bun:test"
import { InstanceFactory } from "~/test/factories"
import { clusterActivityHistory, getActivityClusterStats } from "./sessions"

const localTime = (hour: number, minute = 0, day = 10) =>
    new Date(2024, 0, day, hour, minute).toISOString()

const completedAt = (dateCompleted: string, overrides = {}) =>
    InstanceFactory.forPlayer({ dateCompleted, ...overrides })

describe("clusterActivityHistory", () => {
    test("a gap of four hours splits one day into two play sessions", () => {
        const morning = completedAt(localTime(10))
        const lateMorning = completedAt(localTime(11))
        const evening = completedAt(localTime(16))

        const sessions = clusterActivityHistory([morning, lateMorning, evening])

        expect(sessions.map(s => s.activities.map(a => a.instanceId))).toEqual([
            [evening.instanceId],
            [lateMorning.instanceId, morning.instanceId]
        ])
    })

    test("runs close together either side of midnight are separate sessions", () => {
        const beforeMidnight = completedAt(localTime(23, 30, 10))
        const afterMidnight = completedAt(localTime(0, 30, 11))

        const sessions = clusterActivityHistory([beforeMidnight, afterMidnight])

        expect(sessions).toHaveLength(2)
    })

    test("completions dated in the future are left out", () => {
        const real = completedAt(localTime(10))
        const clockSkewed = completedAt("2999-01-01T00:00:00.000Z")

        const sessions = clusterActivityHistory([real, clockSkewed])

        expect(sessions.flatMap(s => s.activities.map(a => a.instanceId))).toEqual([
            real.instanceId
        ])
    })

    test("a different raid in the same session starts its own cluster", () => {
        const firstAttempt = completedAt(localTime(10), { activityId: 1 })
        const secondAttempt = completedAt(localTime(10, 30), { activityId: 1 })
        const otherRaid = completedAt(localTime(11), { activityId: 2 })

        const [session] = clusterActivityHistory([firstAttempt, secondAttempt, otherRaid])

        expect(session.clusters.map(c => c.activities.length)).toEqual([1, 2])
    })

    test("attempts at the same raid more than two hours apart are separate clusters", () => {
        const early = completedAt(localTime(10))
        const late = completedAt(localTime(12, 30))

        const [session] = clusterActivityHistory([early, late])

        expect(session.clusters).toHaveLength(2)
    })
})

describe("getActivityClusterStats", () => {
    test("best clear ignores faster attempts the player did not complete", () => {
        const slowClear = completedAt(localTime(10), { duration: 600 })
        const abandoned = completedAt(localTime(10, 20), {
            duration: 90,
            player: { completed: false }
        })
        const fastClear = completedAt(localTime(10, 40), { duration: 500 })
        const [session] = clusterActivityHistory([slowClear, abandoned, fastClear])

        const stats = getActivityClusterStats(session.clusters[0])

        expect(stats.bestClear?.instanceId).toBe(fastClear.instanceId)
        expect(stats.clears).toBe(2)
        expect(stats.attempts).toBe(3)
    })

    test("a cluster with no completed attempts has no best clear", () => {
        const wipe = completedAt(localTime(10), { player: { completed: false } })
        const [session] = clusterActivityHistory([wipe])

        expect(getActivityClusterStats(session.clusters[0]).bestClear).toBeNull()
    })
})
