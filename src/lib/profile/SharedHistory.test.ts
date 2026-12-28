import { describe, expect, it } from "bun:test"
import { InstanceFactory } from "~/test/factories"
import { SharedHistory, type SharedInstance } from "./SharedHistory"

const viewer = (ids: string[], isAdmin = false) => ({ membershipIds: ids, isAdmin })

const shared = (overrides: Partial<SharedInstance> = {}): SharedInstance => ({
    ...InstanceFactory.forPlayer(),
    clearedTogether: true,
    fresh: true,
    flawless: false,
    playerCount: 6,
    ...overrides
})

const on = (day: number) => `2026-01-0${day}T00:00:00.000Z`

describe("SharedHistory.tabs", () => {
    it("swaps Finder for Together on someone else's profile", () => {
        expect(SharedHistory.tabs(viewer(["1"]), "2")).toEqual({ finder: false, together: true })
    })

    it("never offers Together on your own profile", () => {
        expect(SharedHistory.tabs(viewer(["1", "3"]), "3")).toEqual({
            finder: true,
            together: false
        })
    })

    it("keeps the Finder for admins on other profiles", () => {
        expect(SharedHistory.tabs(viewer(["1"], true), "2")).toEqual({
            finder: true,
            together: true
        })
    })

    it("offers Together to a signed-out visitor so they can log in", () => {
        expect(SharedHistory.tabs(null, "2")).toEqual({ finder: false, together: true })
    })
})

describe("SharedHistory", () => {
    it("does not count a raid as a clear unless both players finished it", () => {
        const history = new SharedHistory([shared({ clearedTogether: false })])

        expect(history.stats()).toMatchObject({ clears: 0, raids: 1, recent: null, fastest: null })
        expect(history.activities[0].player.completed).toBe(false)
    })

    it("reports the first and latest raid whatever order they arrive in", () => {
        const history = new SharedHistory([
            shared({ dateCompleted: on(5) }),
            shared({ dateCompleted: on(2) }),
            shared({ dateCompleted: on(9) })
        ])

        expect(history.stats()).toMatchObject({ first: on(2), latest: on(9) })
    })

    it("keeps checkpoint and blacklisted clears out of the fastest time", () => {
        const history = new SharedHistory([
            shared({ duration: 100, fresh: false }),
            shared({ duration: 200, isBlacklisted: true }),
            shared({ instanceId: "honest", duration: 900 })
        ])

        expect(history.stats().fastest?.instanceId).toBe("honest")
    })

    it("takes the median clear as the average", () => {
        const history = new SharedHistory([900, 100, 500].map(duration => shared({ duration })))

        expect(history.stats().average?.duration).toBe(500)
    })

    it("counts only cleared small fireteams as lowman", () => {
        const history = new SharedHistory([
            shared({ instanceId: "trio", playerCount: 3 }),
            shared({ instanceId: "wiped", playerCount: 2, clearedTogether: false }),
            shared({ instanceId: "full" })
        ])

        expect(history.list({ result: "lowman", sort: "newest" }).map(a => a.instanceId)).toEqual([
            "trio"
        ])
    })

    it("sorts fastest over full clears only", () => {
        const history = new SharedHistory([
            shared({ instanceId: "slow", duration: 900 }),
            shared({ instanceId: "checkpoint", duration: 60, fresh: false }),
            shared({ instanceId: "quick", duration: 300 })
        ])

        expect(history.list({ result: "all", sort: "fastest" }).map(a => a.instanceId)).toEqual([
            "quick",
            "slow"
        ])
    })

    it("narrows the list to one raid and can show the oldest first", () => {
        const history = new SharedHistory([
            shared({ instanceId: "b", activityId: 4, dateCompleted: on(3) }),
            shared({ instanceId: "other", activityId: 9, dateCompleted: on(1) }),
            shared({ instanceId: "a", activityId: 4, dateCompleted: on(2) })
        ])

        expect(
            history.list({ activityId: 4, result: "all", sort: "oldest" }).map(a => a.instanceId)
        ).toEqual(["a", "b"])
    })
})
