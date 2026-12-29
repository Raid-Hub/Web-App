import { describe, expect, test } from "bun:test"
import { navigationWindow, parseDotNavigation } from "./dotActivityState"

describe("dot activity state", () => {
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

    test("keeps a bounded window around the opened dot, so long histories stay navigable", () => {
        const ids = Array.from({ length: 5000 }, (_, i) => String(i))
        const window = navigationWindow(ids, "4000")
        expect(window.length).toBe(1001)
        expect(window.indexOf("4000")).toBe(500)
    })
})
