import { safeGetItem, safeSetItem } from "./safeStorage"

const NAVIGATION_KEY = "raidActivityNavigationV1"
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
    startNavigation(instanceIds: readonly string[], openedId: string): void {
        safeSetItem(NAVIGATION_KEY, JSON.stringify(navigationWindow(instanceIds, openedId)))
    },

    neighbors(instanceId: string) {
        return parseDotNavigation(safeGetItem(NAVIGATION_KEY), instanceId)
    }
}
