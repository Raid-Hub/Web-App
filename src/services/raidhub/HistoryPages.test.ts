import { describe, expect, it, test } from "bun:test"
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

describe("HistoryPages.status", () => {
    const page = (nextCursor: string | null) => ({
        data: { membershipId: "1", nextCursor },
        isError: false
    })
    const followed = new Map([["1", new Set(["a"])]])

    test("a history with older pages still coming is not reported as complete", () => {
        expect(HistoryPages.status([page("a")], new Map())).toBe("loading")
        expect(HistoryPages.status([page("a"), { isError: false }], followed)).toBe("loading")
    })

    test("a failed older page is not reported as a complete history", () => {
        expect(HistoryPages.status([page("a"), { isError: true }], followed)).toBe("failed")
    })

    test("one failed account does not end loading while another is still paging", () => {
        expect(HistoryPages.status([{ isError: true }, page("a")], new Map())).toBe("loading")
    })

    test("a fully followed history is complete", () => {
        expect(HistoryPages.status([page("a"), page(null)], followed)).toBe("complete")
    })
})

describe("HistoryPages.shown", () => {
    it("shows no history while the first load is still paging", () => {
        expect(HistoryPages.shown("loading", "partial", null)).toEqual({
            status: "loading",
            history: null
        })
    })

    it("keeps the finished history up while a new run pages it again", () => {
        expect(HistoryPages.shown("loading", "partial", "finished")).toEqual({
            status: "complete",
            history: "finished"
        })
    })

    it("keeps the finished history when paging it again fails", () => {
        expect(HistoryPages.shown("failed", "partial", "finished")).toEqual({
            status: "complete",
            history: "finished"
        })
    })

    it("shows what arrived when the first load fails", () => {
        expect(HistoryPages.shown("failed", "partial", null)).toEqual({
            status: "failed",
            history: "partial"
        })
    })

    it("replaces the finished history once the newer one is whole", () => {
        expect(HistoryPages.shown("complete", "newer", "finished")).toEqual({
            status: "complete",
            history: "newer"
        })
    })
})
