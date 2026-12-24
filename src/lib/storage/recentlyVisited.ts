import { type Translator } from "~/lib/i18n/translator"
import type messages from "~/messages/en/recently-visited.json"
import { safeGetItem, safeSetItem } from "./safeStorage"

export type VisitedKind = "player" | "activity" | "clan" | "multi" | "board" | "stats"

export type ResolvedClanBanner = Record<
    "decalPrimary" | "decalSecondary" | "decalTop" | "gonfalcons",
    { path: string; color: string }
>

export type VisitedVisual =
    | { type: "icon"; url: string }
    | { type: "clanBanner"; banner: ResolvedClanBanner }
    | { type: "activity"; completed: boolean; playerCount: number; dateCompleted: string }

export type ActivityVisual = Extract<VisitedVisual, { type: "activity" }>

export type VisitedPage = {
    path: string
    title: string
    kind: VisitedKind
    visitedAt: string
}

const STORAGE_KEY = "recentlyVisitedV1"
const VISUALS_KEY = "recentlyVisitedVisualsV1"
const MAX_VISUALS = 20
const MAX_ENTRIES = 5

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
        const isBoard = page.path.startsWith("/leaderboards/")
        let title = isBoard ? page.title.replace(/\s+Leaderboards?$/, "") : page.title
        title = title.replace(/\s+\d{9,}$/, "").replace(/^Pantheon: [^:]+: /, "")
        return page.path.startsWith("/leaderboards/individual/global/") ? `Global ${title}` : title
    }

    static activityDetail(
        visual: ActivityVisual,
        locale: string,
        t: Translator<typeof messages>["text"]
    ): string {
        const players =
            visual.playerCount === 1
                ? t("onePlayer")
                : t("manyPlayers", { count: visual.playerCount })
        const date = new Date(visual.dateCompleted).toLocaleDateString(locale, {
            dateStyle: "medium"
        })
        return [t(visual.completed ? "activityCleared" : "activityAttempt"), players, date].join(
            " · "
        )
    }

    static merge(previous: readonly VisitedPage[], visit: VisitedPage): VisitedPage[] {
        return [visit, ...previous.filter(page => page.path !== visit.path)].slice(0, MAX_ENTRIES)
    }

    static read(): VisitedPage[] {
        const raw = safeGetItem(STORAGE_KEY)
        if (!raw) return []
        try {
            const parsed: unknown = JSON.parse(raw)
            return Array.isArray(parsed) ? (parsed as VisitedPage[]).slice(0, MAX_ENTRIES) : []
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
        safeSetItem(VISUALS_KEY, "{}")
    }

    static readVisuals(): Record<string, VisitedVisual> {
        const raw = safeGetItem(VISUALS_KEY)
        if (!raw) return {}
        try {
            const parsed: unknown = JSON.parse(raw)
            return parsed && typeof parsed === "object"
                ? (parsed as Record<string, VisitedVisual>)
                : {}
        } catch {
            return {}
        }
    }

    static setVisual(path: string, visual: VisitedVisual): void {
        const others = Object.entries(RecentlyVisited.readVisuals()).filter(([key]) => key !== path)
        const kept = [...others, [path, visual] as const].slice(-MAX_VISUALS)
        safeSetItem(VISUALS_KEY, JSON.stringify(Object.fromEntries(kept)))
    }
}
