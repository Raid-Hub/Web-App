import type { RaidHubInstanceForPlayer } from "~/services/raidhub/types"

/** Filters answered by the activity list alone, so no dot ever costs a request. */
export type DotActivityFilters = {
    from: string
    to: string
    activityType: "all" | "checkpoint" | "full"
    hideViewed: boolean
}

export const DEFAULT_DOT_ACTIVITY_FILTERS: DotActivityFilters = {
    from: "",
    to: "",
    activityType: "all",
    hideViewed: false
}

const parseDay = (value: unknown) =>
    typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : ""

export function parseDotActivityFilters(raw: string | null): DotActivityFilters {
    if (!raw) return DEFAULT_DOT_ACTIVITY_FILTERS
    try {
        const value: unknown = JSON.parse(raw)
        if (!value || typeof value !== "object") return DEFAULT_DOT_ACTIVITY_FILTERS
        const filters = value as Partial<DotActivityFilters>
        return {
            from: parseDay(filters.from),
            to: parseDay(filters.to),
            activityType:
                filters.activityType === "checkpoint" || filters.activityType === "full"
                    ? filters.activityType
                    : "all",
            hideViewed: filters.hideViewed === true
        }
    } catch {
        return DEFAULT_DOT_ACTIVITY_FILTERS
    }
}

/** The viewer's calendar day, which is what the date inputs and the dot tooltips show. */
const localDay = (timestamp: string) => {
    const date = new Date(timestamp)
    const pad = (part: number) => String(part).padStart(2, "0")
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

export function matchesDotActivity(
    activity: RaidHubInstanceForPlayer,
    filters: DotActivityFilters,
    viewed: ReadonlySet<string>
): boolean {
    if (filters.hideViewed && viewed.has(activity.instanceId)) return false

    if (filters.from || filters.to) {
        const day = localDay(activity.dateCompleted)
        if (filters.from && day < filters.from) return false
        if (filters.to && day > filters.to) return false
    }

    if (filters.activityType === "checkpoint") return activity.fresh === false
    if (filters.activityType === "full") return activity.fresh === true && activity.player.completed
    return true
}
