import { describe, expect, test } from "bun:test"
import { InstanceFactory } from "~/test/factories"
import { basicActivityFilter } from "./useRaidTags"

const startedAt = (dateStarted: string) => InstanceFactory.forPlayer({ dateStarted })

describe("basicActivityFilter", () => {
    test("a clear during the shattershafts event week is excluded from tags", () => {
        expect(basicActivityFilter(startedAt("2026-01-29T12:00:00Z"))).toBe(false)
    })

    test("clears just before and just after the shattershafts event stay eligible", () => {
        expect(basicActivityFilter(startedAt("2026-01-27T16:59:59Z"))).toBe(true)
        expect(basicActivityFilter(startedAt("2026-02-03T17:00:01Z"))).toBe(true)
    })

    test("a clear during the quickfang event week is excluded from tags", () => {
        expect(basicActivityFilter(startedAt("2025-09-18T12:00:00Z"))).toBe(false)
    })
})
