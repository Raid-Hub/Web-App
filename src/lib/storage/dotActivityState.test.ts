import { describe, expect, test } from "bun:test"
import {
    parseDotNavigation,
    parseViewedActivities,
    updateViewedActivities
} from "./dotActivityState"

describe("dot activity state", () => {
    test("deduplicates viewed instance IDs, so revisiting a dot does not create duplicates", () => {
        expect(updateViewedActivities('["123","456"]', "123")).toBe('["456","123"]')
    })

    test("ignores malformed viewed data, so corrupt browser storage does not break the graph", () => {
        expect(parseViewedActivities("invalid")).toEqual(new Set())
        expect(parseViewedActivities('["123", 4, "../bad"]')).toEqual(new Set(["123"]))
    })

    test("returns neighbors from the clicked graph order, so navigation does not leave that sequence", () => {
        expect(parseDotNavigation('["123","456","789"]', "456")).toEqual({
            previous: "123",
            next: "789"
        })
    })

    test("returns no neighbors for unknown or invalid instances, so stale navigation cannot redirect", () => {
        expect(parseDotNavigation('["123","456"]', "789")).toBeNull()
        expect(parseDotNavigation('["123","../bad"]', "../bad")).toBeNull()
    })
})
