import { describe, expect, test } from "bun:test"
import { InstanceFactory } from "~/test/factories"
import { FlawlessTriumphs, type TriumphRecords } from "./FlawlessTriumphs"

const DEEP_STONE_CRYPT = 3560923614
const LAST_WISH = 380332968

const records = (profile: Record<number, number>, character: Record<number, number> = {}) => {
    const scope = (states: Record<number, number>) =>
        Object.fromEntries(Object.entries(states).map(([hash, state]) => [hash, { state }]))

    return {
        profileRecords: { data: { records: scope(profile) } },
        characterRecords: { data: { "1": { records: scope(character) } } }
    } as unknown as TriumphRecords
}

describe("FlawlessTriumphs.earned", () => {
    test("a triumph held only by a character still counts", () => {
        const earned = FlawlessTriumphs.earned(records({}, { [DEEP_STONE_CRYPT]: 0 }))

        expect([...(earned ?? [])]).toEqual([8])
    })

    test("an incomplete record is not shown as flawless", () => {
        const earned = FlawlessTriumphs.earned(records({ [LAST_WISH]: 4 }))

        expect(earned?.size).toBe(0)
    })

    test("private records are unknown rather than not earned", () => {
        expect(FlawlessTriumphs.earned({} as TriumphRecords)).toBeNull()
    })

    test("a claimed record on a retired raid counts even when marked not completed", () => {
        const earned = FlawlessTriumphs.earned(records({ [LAST_WISH]: 7 }))

        expect([...(earned ?? [])]).toEqual([4])
    })
})

describe("FlawlessTriumphs.confirm", () => {
    const flawless = (activityId: number) =>
        InstanceFactory.forPlayer({ flawless: true, activityId })

    test("a flawless clear without the triumph loses flawless", () => {
        const [clear] = FlawlessTriumphs.confirm([flawless(8)], new Set([4]))

        expect(clear?.flawless).toBe(false)
    })

    test("flawless stays when held, unavailable, or the raid has no triumph", () => {
        const kept = [
            ...FlawlessTriumphs.confirm([flawless(8)], new Set([8])),
            ...FlawlessTriumphs.confirm([flawless(8)], null),
            ...FlawlessTriumphs.confirm([flawless(1)], new Set())
        ]

        expect(kept.map(a => a.flawless)).toEqual([true, true, true])
    })
})

describe("FlawlessTriumphs.clear", () => {
    const unknown = () => InstanceFactory.forPlayer({ flawless: null, fresh: null })

    test("a known flawless is linked over an earlier unknown run", () => {
        const known = InstanceFactory.forPlayer({ flawless: true, fresh: true })

        expect(FlawlessTriumphs.clear([unknown(), known])).toBe(known)
    })

    test("the earliest unknown run is linked when none is known", () => {
        const first = unknown()

        expect(FlawlessTriumphs.clear([first, unknown()])).toBe(first)
    })

    test("runs with a death, unfinished players and blacklisted runs are never linked", () => {
        const activities = [
            InstanceFactory.forPlayer({ flawless: false, fresh: null }),
            InstanceFactory.forPlayer({
                flawless: null,
                fresh: null,
                player: { completed: false }
            }),
            InstanceFactory.forPlayer({ flawless: null, fresh: null, isBlacklisted: true })
        ]

        expect(FlawlessTriumphs.clear(activities)).toBeNull()
    })
})
