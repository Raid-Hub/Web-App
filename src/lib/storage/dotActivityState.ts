import { safeGetItem, safeSetItem } from "./safeStorage"

const VIEWED_KEY = "viewedRaidActivitiesV1"
const NAVIGATION_KEY = "raidActivityNavigationV1"
const MAX_VIEWED = 1000

export const VIEWED_ACTIVITIES_CHANGED_EVENT = "raidhub:viewed-activities-changed"

export function parseViewedActivities(raw: string | null): Set<string> {
    if (!raw) return new Set()
    try {
        const value: unknown = JSON.parse(raw)
        return Array.isArray(value)
            ? new Set(
                  value.filter((id): id is string => typeof id === "string" && /^\d+$/.test(id))
              )
            : new Set()
    } catch {
        return new Set()
    }
}

export function updateViewedActivities(raw: string | null, instanceId: string): string {
    const viewed = parseViewedActivities(raw)
    viewed.delete(instanceId)
    viewed.add(instanceId)
    return JSON.stringify(Array.from(viewed).slice(-MAX_VIEWED))
}

export function parseDotNavigation(raw: string | null, instanceId: string) {
    if (!raw || !/^\d+$/.test(instanceId)) return null
    try {
        const value: unknown = JSON.parse(raw)
        if (!Array.isArray(value)) return null
        const ids = value.filter((id): id is string => typeof id === "string" && /^\d+$/.test(id))
        const index = ids.indexOf(instanceId)
        if (index < 0) return null
        return {
            previous: ids[index - 1] ?? null,
            next: ids[index + 1] ?? null
        }
    } catch {
        return null
    }
}

export const DotActivityState = {
    readViewed(): Set<string> {
        return parseViewedActivities(safeGetItem(VIEWED_KEY))
    },

    markViewed(instanceId: string): void {
        if (!/^\d+$/.test(instanceId)) return
        safeSetItem(VIEWED_KEY, updateViewedActivities(safeGetItem(VIEWED_KEY), instanceId))
        if (typeof window !== "undefined") {
            window.dispatchEvent(new Event(VIEWED_ACTIVITIES_CHANGED_EVENT))
        }
    },

    startNavigation(instanceIds: readonly string[]): void {
        const ids = instanceIds.filter(id => /^\d+$/.test(id))
        safeSetItem(NAVIGATION_KEY, JSON.stringify(ids))
    },

    neighbors(instanceId: string) {
        return parseDotNavigation(safeGetItem(NAVIGATION_KEY), instanceId)
    }
}
