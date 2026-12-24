import { describe, expect, it } from "bun:test"
import { HistoryPages } from "./HistoryPages"

const held = new Set(["2025-01-21T19:01:51.000Z", "2023-06-02T11:00:00.000Z"])

describe("HistoryPages.moved", () => {
    it("keeps older pages when the first page still ends at the same run", () => {
        expect(HistoryPages.moved(held, "2025-01-21T19:01:51.000Z")).toBe(false)
    })

    it("drops older pages after a new run shifts the first page", () => {
        expect(HistoryPages.moved(held, "2025-01-22T02:10:00.000Z")).toBe(true)
    })

    it("drops older pages when the history now fits in the first page", () => {
        expect(HistoryPages.moved(held, null)).toBe(true)
    })
})
