import { describe, expect, test } from "bun:test"
import {
    HISTORY_PAGE_SIZE,
    countWeeklyRaidClears,
    fetchRaidHistorySince,
    weeklyResetStart,
    type WeeklyRaidActivity
} from "./WeeklyRaidClears"

const TITAN = 3655393761
const HUNTER = 671679327

// Bungie activity hashes and the RaidHub activity ids the manifest maps them to
const DESERT_PERPETUAL = 3257594522
const VAULT = 3881495763
const raidIdForHash = (hash: number) =>
    new Map([
        [DESERT_PERPETUAL, 11],
        [VAULT, 9]
    ]).get(hash) ?? null

const run = (
    referenceId: number,
    period: string,
    { completed = 1, seconds = 600 } = {}
): WeeklyRaidActivity => ({
    period,
    activityDetails: { referenceId },
    values: {
        completed: { basic: { value: completed } },
        activityDurationSeconds: { basic: { value: seconds } }
    }
})

describe("weekly raid clears", () => {
    test("resets on Tuesday at 17:00 UTC, not a day or a week off", () => {
        expect(weeklyResetStart(new Date("2025-05-20T16:59:59.999Z")).toISOString()).toBe(
            "2025-05-13T17:00:00.000Z"
        )
        expect(weeklyResetStart(new Date("2025-05-20T17:00:00.000Z")).toISOString()).toBe(
            "2025-05-20T17:00:00.000Z"
        )
    })

    test("maps activity hashes to raids and counts each character's clears this week", () => {
        const counts = countWeeklyRaidClears(
            [
                {
                    characterId: "titan",
                    classHash: TITAN,
                    activities: [
                        run(DESERT_PERPETUAL, "2025-05-21T11:00:00Z"),
                        run(DESERT_PERPETUAL, "2025-05-21T11:30:00Z", { completed: 0 }),
                        // started before reset, finished after it
                        run(DESERT_PERPETUAL, "2025-05-20T16:30:00Z", { seconds: 3600 }),
                        run(DESERT_PERPETUAL, "2025-05-20T15:00:00Z", { seconds: 3600 })
                    ]
                },
                {
                    characterId: "hunter",
                    classHash: HUNTER,
                    activities: [run(VAULT, "2025-05-21T10:00:00Z")]
                }
            ],
            raidIdForHash,
            new Date("2025-05-21T12:00:00Z")
        )

        expect(counts.get(11)?.map(c => c.clears)).toEqual([2, 0])
        expect(counts.get(9)?.map(c => c.clears)).toEqual([0, 1])
    })

    test("reads further pages only while the oldest run is still in this week", async () => {
        const resetStart = new Date("2025-05-20T17:00:00Z")
        const fullPage = (period: string) =>
            Array.from({ length: HISTORY_PAGE_SIZE }, () => run(VAULT, period))
        const requested: number[] = []

        const activities = await fetchRaidHistorySince(page => {
            requested.push(page)
            return Promise.resolve(
                fullPage(page === 0 ? "2025-05-21T10:00:00Z" : "2025-05-19T10:00:00Z")
            )
        }, resetStart)

        expect(requested).toEqual([0, 1])
        expect(activities).toHaveLength(2 * HISTORY_PAGE_SIZE)
    })

    test("treats Bungie's omitted list as a character with no raids, not a failure", async () => {
        expect(await fetchRaidHistorySince(() => Promise.resolve(undefined), new Date())).toEqual(
            []
        )
    })

    test("fails rather than undercounting when history never reaches reset", () => {
        const page = Array.from({ length: HISTORY_PAGE_SIZE }, () =>
            run(VAULT, "2025-05-21T10:00:00Z")
        )

        expect(
            fetchRaidHistorySince(() => Promise.resolve(page), new Date("2025-05-20T17:00:00Z"))
        ).rejects.toThrow()
    })
})
