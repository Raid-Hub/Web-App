import { type RaidHubInstanceForPlayer } from "~/services/raidhub/types"

export const countActivitiesByMonthDay = (
    activities: readonly RaidHubInstanceForPlayer[],
    year: number,
    month: number
) => {
    const counts = new Map<number, number>()

    for (const activity of activities) {
        const completedAt = new Date(activity.dateCompleted)
        if (
            !Number.isFinite(completedAt.getTime()) ||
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
