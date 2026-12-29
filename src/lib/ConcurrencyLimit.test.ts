import { describe, expect, test } from "bun:test"
import { ConcurrencyLimit } from "./ConcurrencyLimit"

describe("ConcurrencyLimit.run", () => {
    test("never has more than the limit in flight, so a long list of rows cannot flood the API", async () => {
        const limit = new ConcurrencyLimit(2)
        let inFlight = 0
        let peak = 0
        const gates: Array<() => void> = []

        const results = Array.from({ length: 5 }, (_, i) =>
            limit.run(async () => {
                inFlight++
                peak = Math.max(peak, inFlight)
                await new Promise<void>(resolve => gates.push(resolve))
                inFlight--
                return i
            })
        )

        let settled = false
        void Promise.all(results).then(() => (settled = true))
        while (!settled) {
            gates.splice(0).forEach(open => open())
            await Promise.resolve()
        }

        expect(await Promise.all(results)).toEqual([0, 1, 2, 3, 4])
        expect(peak).toBe(2)
    })

    test("a failed task frees its slot, so one error does not stall the queue", async () => {
        const limit = new ConcurrencyLimit(1)

        const failed = limit.run(() => Promise.reject(new Error("boom")))
        const next = limit.run(() => Promise.resolve("ok"))

        expect(await failed.catch((e: unknown) => e)).toEqual(new Error("boom"))
        expect(await next).toBe("ok")
    })
})
