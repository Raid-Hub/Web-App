type WeeklyRaidActivity = {
    period: string
    activityDetails: {
        referenceId: number
    }
    values: {
        completed?: {
            basic: {
                value: number
            }
        }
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

export function countWeeklyRaidClears(
    characters: readonly WeeklyRaidCharacterHistory[],
    raidIds: readonly number[],
    now: Date
): Map<number, WeeklyRaidCharacterClearCount[]> {
    const resetStart = weeklyResetStart(now).getTime()
    const countsByRaid = new Map(raidIds.map(raidId => [raidId, new Map<string, number>()]))

    for (const character of characters) {
        for (const activity of character.activities) {
            const completedAt = Date.parse(activity.period)
            const raidCounts = countsByRaid.get(activity.activityDetails.referenceId)

            if (
                !raidCounts ||
                activity.values.completed?.basic.value !== 1 ||
                !Number.isFinite(completedAt) ||
                completedAt < resetStart ||
                completedAt > now.getTime()
            ) {
                continue
            }

            raidCounts.set(character.characterId, (raidCounts.get(character.characterId) ?? 0) + 1)
        }
    }

    return new Map(
        raidIds.map(raidId => [
            raidId,
            characters.map(character => ({
                characterId: character.characterId,
                classHash: character.classHash,
                clears: countsByRaid.get(raidId)?.get(character.characterId) ?? 0
            }))
        ])
    )
}
