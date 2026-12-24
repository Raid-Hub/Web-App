import { describe, expect, test } from "bun:test"
import { Translator } from "~/lib/i18n/translator"
import messages from "~/messages/en/recently-visited.json"
import { RecentlyVisited, type VisitedPage } from "./recentlyVisited"

const visit = (path: string, visitedAt = "2026-12-22T00:00:00.000Z"): VisitedPage => ({
    path,
    title: path,
    kind: "board",
    visitedAt
})

describe("RecentlyVisited.classify", () => {
    test("tracks id pages and boards but not the home page or static pages", () => {
        expect(RecentlyVisited.classify("/profile/4611686018471720980")).toBe("player")
        expect(RecentlyVisited.classify("/pgcr/17317099054")).toBe("activity")
        expect(RecentlyVisited.classify("/clan/2963543")).toBe("clan")
        expect(RecentlyVisited.classify("/leaderboards/individual/global/full-clears")).toBe(
            "board"
        )
        expect(RecentlyVisited.classify("/clans")).toBe("board")
        expect(RecentlyVisited.classify("/analytics/weapon-meta")).toBe("stats")
        expect(RecentlyVisited.classify("/")).toBeNull()
        expect(RecentlyVisited.classify("/faq")).toBeNull()
    })
})

describe("RecentlyVisited.displayTitle", () => {
    test("drops the instance id and the leaderboard suffix so labels stay short", () => {
        expect(
            RecentlyVisited.displayTitle({
                path: "/pgcr/17317099054",
                title: "The Desert Perpetual (Epic) 17317099054"
            })
        ).toBe("The Desert Perpetual (Epic)")
        expect(
            RecentlyVisited.displayTitle({
                path: "/leaderboards/individual/global/full-clears",
                title: "Full Clears Leaderboards"
            })
        ).toBe("Global Full Clears")
    })

    test("names the leaderboard scope and drops the repeated Pantheon prefix", () => {
        expect(
            RecentlyVisited.displayTitle({
                path: "/leaderboards/individual/global/clears",
                title: "Clears Leaderboards"
            })
        ).toBe("Global Clears")
        expect(
            RecentlyVisited.displayTitle({
                path: "/leaderboards/team/custom/pantheon-community-race",
                title: "Pantheon: Monument of Triumph: Insurrection Prime Revolutionary Community Race"
            })
        ).toBe("Insurrection Prime Revolutionary Community Race")
    })

    test("keeps the clan leaderboard title whole", () => {
        expect(RecentlyVisited.displayTitle({ path: "/clans", title: "Clan Leaderboards" })).toBe(
            "Clan Leaderboards"
        )
    })
})

describe("RecentlyVisited.merge", () => {
    test("moves a revisited page to the front instead of listing it twice", () => {
        const merged = RecentlyVisited.merge([visit("/a"), visit("/b")], visit("/b", "later"))
        expect(merged.map(page => page.path)).toEqual(["/b", "/a"])
        expect(merged[0].visitedAt).toBe("later")
    })

    test("drops the oldest page once the list is full", () => {
        const full = Array.from({ length: 5 }, (_, i) => visit(`/p${i}`))
        const merged = RecentlyVisited.merge(full, visit("/new"))
        expect(merged).toHaveLength(5)
        expect(merged[0].path).toBe("/new")
        expect(merged.map(page => page.path)).not.toContain("/p4")
    })
})

describe("RecentlyVisited.activityDetail", () => {
    const { text: t } = new Translator(messages, {})

    test("separates a clear from an attempt of the same activity", () => {
        const base = {
            type: "activity",
            playerCount: 6,
            dateCompleted: "2026-06-13T12:00:00.000Z"
        } as const
        expect(RecentlyVisited.activityDetail({ ...base, completed: true }, "en-US", t)).toBe(
            "Cleared · 6 players · Jun 13, 2026"
        )
        expect(RecentlyVisited.activityDetail({ ...base, completed: false }, "en-US", t)).toBe(
            "Attempt · 6 players · Jun 13, 2026"
        )
    })

    test("uses the singular for a solo run", () => {
        expect(
            RecentlyVisited.activityDetail(
                {
                    type: "activity",
                    completed: true,
                    playerCount: 1,
                    dateCompleted: "2026-06-13T12:00:00.000Z"
                },
                "en-US",
                t
            )
        ).toBe("Cleared · 1 player · Jun 13, 2026")
    })
})
