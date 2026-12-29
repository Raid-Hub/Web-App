import type { RaidHubInstanceForPlayer } from "~/services/raidhub/types"

const RUN_TYPES = ["all", "clears", "full", "checkpoint"] as const

/** Filters answered by the activity list alone, so no dot ever costs a request. */
export type DotActivityFilters = {
    from: string
    to: string
    runType: (typeof RUN_TYPES)[number]
    lowman: boolean
    flawless: boolean
    hideShortFails: boolean
    hideCheckpointBots: boolean
}

export const DEFAULT_DOT_ACTIVITY_FILTERS: DotActivityFilters = {
    from: "",
    to: "",
    runType: "all",
    lowman: false,
    flawless: false,
    hideShortFails: true,
    hideCheckpointBots: true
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
            runType: RUN_TYPES.find(type => type === filters.runType) ?? "all",
            lowman: filters.lowman === true,
            flawless: filters.flawless === true,
            hideShortFails: filters.hideShortFails !== false,
            hideCheckpointBots: filters.hideCheckpointBots !== false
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

/** A failed run that ended early or never had a full team. */
const isShortFail = ({ player, duration, playerCount }: RaidHubInstanceForPlayer) =>
    !player.completed && (duration < 15 * 60 || playerCount < 6)

export function matchesDotActivity(
    activity: RaidHubInstanceForPlayer,
    filters: DotActivityFilters
): boolean {
    const { completed } = activity.player

    if (filters.hideShortFails && isShortFail(activity)) return false
    // A bot that hands out checkpoints sees far more players than a fireteam can.
    if (filters.hideCheckpointBots && activity.playerCount > 50) return false
    if (filters.lowman && !(completed && activity.playerCount <= 3)) return false
    if (filters.flawless && !activity.flawless) return false

    if (filters.from || filters.to) {
        const day = localDay(activity.dateCompleted)
        if (filters.from && day < filters.from) return false
        if (filters.to && day > filters.to) return false
    }

    switch (filters.runType) {
        case "all":
            return true
        case "clears":
            return completed
        case "full":
            return activity.fresh === true && completed
        case "checkpoint":
            return activity.fresh === false
    }
}
