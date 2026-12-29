import { type RaidHubInstanceForPlayer } from "~/services/raidhub/types"

/** Clears per day of one month, by the viewer's local date like the timeline. */
export const countClearsByMonthDay = (
    activities: readonly RaidHubInstanceForPlayer[],
    year: number,
    month: number
) => {
    const counts = new Map<number, number>()

    for (const activity of activities) {
        if (!activity.player.completed) continue

        const completedAt = new Date(activity.dateCompleted)
        if (
            completedAt.getTime() > Date.now() ||
            completedAt.getFullYear() !== year ||
            completedAt.getMonth() !== month
        ) {
            continue
        }

        const day = completedAt.getDate()
        counts.set(day, (counts.get(day) ?? 0) + 1)
    }

    return counts
}
