import { safeGetItem, safeSetItem } from "./safeStorage"

export type VisitedKind = "player" | "activity" | "clan" | "multi" | "board" | "stats"

export type VisitedPage = {
    path: string
    title: string
    kind: VisitedKind
    visitedAt: string
}

export const RECENTLY_VISITED_LABELS: Record<VisitedKind, string> = {
    player: "Player",
    activity: "Activity",
    clan: "Clan",
    multi: "Multi-activity report",
    board: "Leaderboard",
    stats: "Stats"
}

const STORAGE_KEY = "recentlyVisitedV1"
const MAX_ENTRIES = 10

const KIND_BY_PREFIX: readonly (readonly [string, VisitedKind])[] = [
    ["/profile/", "player"],
    ["/pgcr/", "activity"],
    ["/clan/", "clan"],
    ["/multi/", "multi"],
    ["/leaderboards/", "board"],
    ["/analytics/", "stats"]
]

export class RecentlyVisited {
    static classify(path: string): VisitedKind | null {
        if (path === "/clans") return "board"
        const match = KIND_BY_PREFIX.find(([prefix]) => path.startsWith(prefix))
        return match ? match[1] : null
    }

    static displayTitle(page: Pick<VisitedPage, "path" | "title">): string {
        const withoutBoardSuffix = page.path.startsWith("/leaderboards/")
            ? page.title.replace(/\s+Leaderboards?$/, "")
            : page.title
        return withoutBoardSuffix.replace(/\s+\d{9,}$/, "")
    }

    static merge(previous: readonly VisitedPage[], visit: VisitedPage): VisitedPage[] {
        return [visit, ...previous.filter(page => page.path !== visit.path)].slice(0, MAX_ENTRIES)
    }

    static read(): VisitedPage[] {
        const raw = safeGetItem(STORAGE_KEY)
        if (!raw) return []
        try {
            const parsed: unknown = JSON.parse(raw)
            return Array.isArray(parsed) ? (parsed as VisitedPage[]) : []
        } catch {
            return []
        }
    }

    static record(visit: VisitedPage): void {
        safeSetItem(
            STORAGE_KEY,
            JSON.stringify(RecentlyVisited.merge(RecentlyVisited.read(), visit))
        )
    }

    static clear(): void {
        safeSetItem(STORAGE_KEY, "[]")
    }
}
