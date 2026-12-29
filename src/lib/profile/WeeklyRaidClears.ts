export type WeeklyRaidActivity = {
    period: string
    activityDetails: {
        referenceId: number
    }
    values: {
        completed?: { basic: { value: number } }
        activityDurationSeconds?: { basic: { value: number } }
    }
}

export type WeeklyRaidCharacterHistory = {
    characterId: string
    classHash: number
    activities: readonly WeeklyRaidActivity[]
}

export type WeeklyRaidCharacterClearCount = {
    characterId: string
    classHash: number
    clears: number
}

const WEEK_IN_MS = 7 * 24 * 60 * 60 * 1000
export const HISTORY_PAGE_SIZE = 250
const MAX_HISTORY_PAGES = 4

export function weeklyResetStart(now: Date): Date {
    const daysSinceTuesday = (now.getUTCDay() - 2 + 7) % 7
    let reset = Date.UTC(
        now.getUTCFullYear(),
        now.getUTCMonth(),
        now.getUTCDate() - daysSinceTuesday,
        17
    )

    if (now.getTime() < reset) {
        reset -= WEEK_IN_MS
    }

    return new Date(reset)
}

// period is when the run started, and a run that finishes after reset counts for the new week
const endedAt = (activity: WeeklyRaidActivity) =>
    Date.parse(activity.period) + (activity.values.activityDurationSeconds?.basic.value ?? 0) * 1000

/** Reads a character's history, newest first, until it reaches a run that ended before reset. */
export async function fetchRaidHistorySince(
    fetchPage: (page: number) => Promise<readonly WeeklyRaidActivity[] | undefined>,
    resetStart: Date
): Promise<WeeklyRaidActivity[]> {
    const activities: WeeklyRaidActivity[] = []

    for (let page = 0; page < MAX_HISTORY_PAGES; page++) {
        // Bungie omits the list entirely when there is nothing on the page
        const pageActivities = (await fetchPage(page)) ?? []
        activities.push(...pageActivities)

        const oldest = pageActivities.at(-1)
        if (
            !oldest ||
            pageActivities.length < HISTORY_PAGE_SIZE ||
            endedAt(oldest) < resetStart.getTime()
        ) {
            return activities
        }
    }

    throw new Error("Raid history did not reach the weekly reset")
}

/** Only raids with at least one clear this week have an entry. */
export function countWeeklyRaidClears(
    characters: readonly WeeklyRaidCharacterHistory[],
    raidIdForHash: (hash: number) => number | null,
    now: Date
): Map<number, WeeklyRaidCharacterClearCount[]> {
    const resetStart = weeklyResetStart(now).getTime()
    const countsByRaid = new Map<number, Map<string, number>>()

    for (const character of characters) {
        for (const activity of character.activities) {
            if (activity.values.completed?.basic.value !== 1 || endedAt(activity) < resetStart) {
                continue
            }

            const raidId = raidIdForHash(activity.activityDetails.referenceId)
            if (raidId === null) continue

            const raidCounts = countsByRaid.get(raidId) ?? new Map<string, number>()
            raidCounts.set(character.characterId, (raidCounts.get(character.characterId) ?? 0) + 1)
            countsByRaid.set(raidId, raidCounts)
        }
    }

    return new Map(
        Array.from(countsByRaid, ([raidId, counts]) => [
            raidId,
            characters.map(({ characterId, classHash }) => ({
                characterId,
                classHash,
                clears: counts.get(characterId) ?? 0
            }))
        ])
    )
}
