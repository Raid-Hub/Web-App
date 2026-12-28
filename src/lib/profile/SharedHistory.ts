import { Collection } from "@discordjs/collection"
import { medianElement } from "~/lib/math"
import { type RaidHubInstanceForPlayer } from "~/services/raidhub/types"
import { RaidTags } from "./RaidTags"

export type SharedInstance = RaidHubInstanceForPlayer & { clearedTogether: boolean }

export type SharedResultFilter = "all" | "clears" | "lowman" | "flawless"
export type SharedSort = "newest" | "oldest" | "fastest"

/** The raids the signed-in viewer shares with the player whose profile they are on. */
export class SharedHistory {
    /**
     * Newest first. A player counts as having completed one only if both did, so the profile's
     * dot graph, tags and time rules apply to the pair unchanged.
     */
    readonly activities: readonly RaidHubInstanceForPlayer[]

    constructor(instances: readonly SharedInstance[]) {
        this.activities = instances
            .map(({ clearedTogether, ...instance }) => ({
                ...instance,
                player: { ...instance.player, completed: clearedTogether }
            }))
            .sort((a, b) => Date.parse(b.dateCompleted) - Date.parse(a.dateCompleted))
    }

    /** Which of the two instance search tabs a profile offers. A null viewer is signed out. */
    static tabs(
        viewer: { membershipIds: readonly string[]; isAdmin: boolean } | null,
        profileId: string
    ) {
        const isOwn = viewer?.membershipIds.includes(profileId) ?? false
        return { finder: isOwn || (viewer?.isAdmin ?? false), together: !isOwn }
    }

    byActivity() {
        const groups = new Collection<number, Collection<string, RaidHubInstanceForPlayer>>()
        for (const activity of this.activities) {
            groups
                .ensure(activity.activityId, () => new Collection())
                .set(activity.instanceId, activity)
        }
        return groups
    }

    /**
     * Raid cards the pair has history in, in Classic order (newest first), with each Pantheon
     * at its release-date position in that same list.
     */
    orderedActivityIds(
        raidOrder: readonly number[],
        pantheonIds: readonly number[],
        releaseDateOf: (activityId: number) => string | null
    ) {
        const present = this.byActivity()
        const pantheon = new Set(pantheonIds)
        const raids = raidOrder.filter(id => present.has(id) && !pantheon.has(id))
        const remaining = pantheonIds
            .filter(id => present.has(id))
            .toSorted(
                (a, b) =>
                    SharedHistory.releaseTime(b, releaseDateOf) -
                    SharedHistory.releaseTime(a, releaseDateOf)
            )

        const ordered: number[] = []
        let nextPantheon = 0
        for (const raidId of raids) {
            const raidTime = SharedHistory.releaseTime(raidId, releaseDateOf)
            while (
                nextPantheon < remaining.length &&
                SharedHistory.releaseTime(remaining[nextPantheon], releaseDateOf) >= raidTime
            ) {
                ordered.push(remaining[nextPantheon++])
            }
            ordered.push(raidId)
        }
        while (nextPantheon < remaining.length) ordered.push(remaining[nextPantheon++])
        return ordered
    }

    private static releaseTime(
        activityId: number,
        releaseDateOf: (activityId: number) => string | null
    ) {
        const value = releaseDateOf(activityId)
        if (!value) return Number.NEGATIVE_INFINITY
        const time = Date.parse(value)
        return Number.isNaN(time) ? Number.NEGATIVE_INFINITY : time
    }

    stats(activityId?: number) {
        const activities = this.activities.filter(
            a => activityId === undefined || a.activityId === activityId
        )
        const fullClears = activities.filter(SharedHistory.isFullClear)

        return {
            raids: activities.length,
            clears: activities.filter(a => a.player.completed).length,
            first: activities.at(-1)?.dateCompleted ?? null,
            latest: activities.at(0)?.dateCompleted ?? null,
            recent: activities.find(a => a.player.completed && a.fresh) ?? null,
            fastest: fullClears.toSorted((a, b) => a.duration - b.duration).at(0) ?? null,
            average: fullClears.length
                ? medianElement(
                      new Collection(
                          fullClears
                              .toSorted((a, b) => a.duration - b.duration)
                              .map(a => [a.instanceId, a])
                      )
                  )
                : null
        }
    }

    list({
        activityId,
        result,
        sort
    }: {
        activityId?: number
        result: SharedResultFilter
        sort: SharedSort
    }) {
        const matches = this.activities.filter(
            a =>
                (activityId === undefined || a.activityId === activityId) &&
                (result === "all" ||
                    (a.player.completed &&
                        (result === "clears" ||
                            (result === "lowman" ? a.playerCount <= 3 : !!a.flawless))))
        )

        switch (sort) {
            case "newest":
                return matches
            case "oldest":
                return matches.toReversed()
            case "fastest":
                return matches
                    .filter(SharedHistory.isFullClear)
                    .sort((a, b) => a.duration - b.duration)
        }
    }

    private static isFullClear(activity: RaidHubInstanceForPlayer) {
        return !!activity.fresh && RaidTags.isEligible(activity)
    }
}
