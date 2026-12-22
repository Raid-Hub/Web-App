import { describe, expect, it } from "bun:test"
import { ClusterGuardianFetchBudget } from "./ClusterGuardianFetchBudget"

const requestAll = (budget: ClusterGuardianFetchBudget, count: number) => {
    const granted = Array.from({ length: count }, () => false)
    const releases = granted.map((_, i) =>
        budget.request(() => {
            granted[i] = true
        })
    )
    return { granted, releases }
}

describe("ClusterGuardianFetchBudget", () => {
    it("grants at most 3 slots at once so a profile with many clusters cannot fire a burst of instance fetches", () => {
        const { granted } = requestAll(new ClusterGuardianFetchBudget(), 8)
        expect(granted.filter(Boolean)).toHaveLength(3)
    })

    it("hands a released slot to the oldest waiting request and nobody else", () => {
        const { granted, releases } = requestAll(new ClusterGuardianFetchBudget(), 6)
        releases[0]()
        expect(granted).toEqual([true, true, true, true, false, false])
        releases[1]()
        expect(granted).toEqual([true, true, true, true, true, false])
    })

    it("does not wake anyone when a request that never held a slot is released twice or after leaving the queue", () => {
        const { granted, releases } = requestAll(new ClusterGuardianFetchBudget(), 5)
        releases[4]()
        releases[4]()
        releases[0]()
        releases[0]()
        expect(granted).toEqual([true, true, true, true, false])
    })
})
