import { type RaidHubInstanceForPlayer } from "~/services/raidhub/types"

export const GOAL_TIERS = ["normal", "master"] as const
export type GoalTier = (typeof GOAL_TIERS)[number]

export const GOAL_TIER_LABELS: Record<GoalTier, string> = {
    normal: "Normal",
    master: "Master"
}

export const GOAL_FIRETEAM_SIZES = [6, 3, 2, 1] as const
export type GoalFireteamSize = (typeof GOAL_FIRETEAM_SIZES)[number]

export type PbGoalKey = `${number}:${GoalTier}:${GoalFireteamSize}`

export type PbGoal = { tier: GoalTier; size: GoalFireteamSize; seconds: number }

const MAX_GOAL_SECONDS = 100 * 60 * 60 - 1
const KEY_PATTERN = /^[1-9]\d*:(normal|master):(6|3|2|1)$/

export class PbGoals {
    static key(raidId: number, tier: GoalTier, size: GoalFireteamSize): PbGoalKey {
        return `${raidId}:${tier}:${size}`
    }

    /** Keeps only well-formed entries so one corrupt goal never hides the others. */
    static parse(value: unknown): Readonly<Record<string, number>> {
        if (!value || typeof value !== "object" || Array.isArray(value)) return {}
        const goals: Record<string, number> = {}
        for (const [key, seconds] of Object.entries(value as Record<string, unknown>)) {
            if (
                KEY_PATTERN.test(key) &&
                typeof seconds === "number" &&
                Number.isInteger(seconds) &&
                seconds > 0 &&
                seconds <= MAX_GOAL_SECONDS
            ) {
                goals[key] = seconds
            }
        }
        return goals
    }

    /** The goals set for one raid, ordered by tier then fireteam size. */
    static forRaid(goals: Readonly<Record<string, number>>, raidId: number): PbGoal[] {
        const found: PbGoal[] = []
        for (const tier of GOAL_TIERS) {
            for (const size of GOAL_FIRETEAM_SIZES) {
                const seconds = goals[PbGoals.key(raidId, tier, size)]
                if (seconds) found.push({ tier, size, seconds })
            }
        }
        return found
    }

    /** Parses "m:ss" or "h:mm:ss"; returns null for anything else or a zero time. */
    static parseTime(text: string): number | null {
        const match = /^\s*(?:(\d{1,2}):)?(\d{1,3}):([0-5]\d)\s*$/.exec(text)
        if (!match) return null
        const [, hours, minutes, seconds] = match
        if (hours && Number(minutes) > 59) return null
        const total = Number(hours ?? 0) * 3600 + Number(minutes) * 60 + Number(seconds)
        return total > 0 && total <= MAX_GOAL_SECONDS ? total : null
    }

    static formatTime(totalSeconds: number): string {
        const hours = Math.floor(totalSeconds / 3600)
        const minutes = Math.floor((totalSeconds % 3600) / 60)
        const seconds = totalSeconds % 60
        const ss = String(seconds).padStart(2, "0")
        return hours ? `${hours}:${String(minutes).padStart(2, "0")}:${ss}` : `${minutes}:${ss}`
    }

    /** Fastest fresh clear at exactly this fireteam size and tier. The caller passes clears already narrowed by basicActivityFilter, as the card's "Fastest" stat does. */
    static bestMatching(
        activities: Iterable<RaidHubInstanceForPlayer>,
        goal: Pick<PbGoal, "tier" | "size">,
        elevatedDifficulties: readonly number[]
    ): number | null {
        let best: number | null = null
        for (const activity of activities) {
            if (!activity.fresh || !activity.player.completed) continue
            if (activity.playerCount !== goal.size) continue
            const tier: GoalTier = elevatedDifficulties.includes(activity.versionId)
                ? "master"
                : "normal"
            if (tier !== goal.tier) continue
            if (best === null || activity.duration < best) best = activity.duration
        }
        return best
    }
}
