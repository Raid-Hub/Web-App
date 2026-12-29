import type { RaidHubInstanceForPlayer } from "~/services/raidhub/types"

export type RaidSummaryStats = {
    clears: number
    fullClears: number
    checkpointClears: number
    flawless: number
    duos: number
    trios: number
    streak: number
}

export const summarizeRaidActivities = (
    activities: readonly RaidHubInstanceForPlayer[],
    raidActivityIds: ReadonlySet<number>
): RaidSummaryStats => {
    const raidsByInstance = new Map(
        activities
            .filter(activity => raidActivityIds.has(activity.activityId))
            .map(activity => [activity.instanceId, activity])
    )
    const raids = Array.from(raidsByInstance.values())
    const clears = raids.filter(activity => activity.player.completed)

    const latestFirst = raids.toSorted(
        (a, b) =>
            Date.parse(b.dateStarted) - Date.parse(a.dateStarted) ||
            Date.parse(b.dateCompleted) - Date.parse(a.dateCompleted)
    )
    let streak = 0
    for (const activity of latestFirst) {
        if (!activity.player.completed) break
        streak += 1
    }

    return {
        clears: clears.length,
        fullClears: clears.filter(activity => activity.fresh === true).length,
        checkpointClears: clears.filter(activity => activity.fresh === false).length,
        flawless: clears.filter(activity => activity.flawless === true).length,
        duos: clears.filter(activity => activity.playerCount === 2).length,
        trios: clears.filter(activity => activity.playerCount === 3).length,
        streak
    }
}
