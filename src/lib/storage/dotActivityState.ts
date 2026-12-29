import { safeGetItem, safeSetItem } from "./safeStorage"

export const VIEWED_ACTIVITIES_KEY = "viewedRaidActivitiesV1"
const NAVIGATION_KEY = "raidActivityNavigationV1"
const MAX_VIEWED = 1000
const MAX_NAVIGATION = 1001

const isInstanceId = (id: unknown): id is string => typeof id === "string" && /^\d+$/.test(id)

function parseInstanceIds(raw: string | null): string[] {
    if (!raw) return []
    try {
        const value: unknown = JSON.parse(raw)
        return Array.isArray(value) ? value.filter(isInstanceId) : []
    } catch {
        return []
    }
}

export function parseViewedActivities(raw: string | null): Set<string> {
    return new Set(parseInstanceIds(raw))
}

export function updateViewedActivities(raw: string | null, instanceId: string): string {
    const viewed = parseViewedActivities(raw)
    viewed.delete(instanceId)
    viewed.add(instanceId)
    return JSON.stringify(Array.from(viewed).slice(-MAX_VIEWED))
}

/** The stretch of a dot sequence around the opened dot, so storage stays small for long histories. */
export function navigationWindow(instanceIds: readonly string[], openedId: string): string[] {
    const half = Math.floor(MAX_NAVIGATION / 2)
    const start = Math.max(0, instanceIds.indexOf(openedId) - half)
    return instanceIds.slice(start, start + MAX_NAVIGATION)
}

export function parseDotNavigation(raw: string | null, instanceId: string) {
    const ids = parseInstanceIds(raw)
    const index = ids.indexOf(instanceId)
    if (index < 0) return null
    return {
        previous: ids[index - 1] ?? null,
        next: ids[index + 1] ?? null
    }
}

export const DotActivityState = {
    readViewed(): Set<string> {
        return parseViewedActivities(safeGetItem(VIEWED_ACTIVITIES_KEY))
    },

    markViewed(instanceId: string): void {
        if (!isInstanceId(instanceId)) return
        safeSetItem(
            VIEWED_ACTIVITIES_KEY,
            updateViewedActivities(safeGetItem(VIEWED_ACTIVITIES_KEY), instanceId)
        )
    },

    startNavigation(instanceIds: readonly string[], openedId: string): void {
        safeSetItem(NAVIGATION_KEY, JSON.stringify(navigationWindow(instanceIds, openedId)))
    },

    neighbors(instanceId: string) {
        return parseDotNavigation(safeGetItem(NAVIGATION_KEY), instanceId)
    }
}
