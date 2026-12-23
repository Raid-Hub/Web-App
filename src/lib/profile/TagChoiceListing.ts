import { type RaidHubInstanceForPlayer } from "~/services/raidhub/types"
import { type RaidTagOverrideMap } from "./RaidTagOverrides"
import { type RaidTags } from "./RaidTags"

export type TagChoice = {
    raidId: number
    category: number
    /** The clear the profile links this tag to now. */
    selected: RaidHubInstanceForPlayer
    /** The clear the tag links to when the owner has made no choice. */
    automatic: RaidHubInstanceForPlayer
    isOverridden: boolean
    /** Every clear that may stand in for the tag, in the order the automatic pick prefers them. */
    candidates: readonly RaidHubInstanceForPlayer[]
}

/** The tags an owner has a real choice about, computed with the same RaidTags rules the profile cards and the server use. */
export class TagChoiceListing {
    constructor(private readonly rules: RaidTags) {}

    /** Tags with more than one qualifying clear, raid by raid in the order given. */
    forRaids(
        raidIds: readonly number[],
        activities: readonly RaidHubInstanceForPlayer[],
        overrides: RaidTagOverrideMap
    ): TagChoice[] {
        const byRaid = new Map<number, RaidHubInstanceForPlayer[]>()
        for (const activity of activities) {
            const raid = byRaid.get(activity.activityId)
            if (raid) raid.push(activity)
            else byRaid.set(activity.activityId, [activity])
        }

        return raidIds.flatMap(raidId => {
            const raidActivities = byRaid.get(raidId) ?? []
            return this.rules
                .select(raidActivities, overrides[raidId])
                .map(tag => ({
                    raidId,
                    category: tag.category,
                    selected: tag.activity,
                    isOverridden: tag.isOverridden,
                    candidates: this.rules.candidates(raidActivities, tag.category)
                }))
                .filter(tag => tag.candidates.length > 1)
                .map(tag => ({ ...tag, automatic: tag.candidates[0] }))
        })
    }
}
