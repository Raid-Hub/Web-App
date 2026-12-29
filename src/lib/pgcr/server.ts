import { notFound } from "next/navigation"
import { getPgcrShortActivityName } from "~/lib/pgcr/formatting"
import { formatLeaderboardRaceLabel } from "~/lib/pgcr/leaderboard-tag"
import { reactRequestDedupe } from "~/lib/react-cache"
import { pageReadFetch } from "~/lib/server/saferFetch"
import { Tag } from "~/models/tag"
import { RaidHubError } from "~/services/raidhub/RaidHubError"
import { getRaidHubApi } from "~/services/raidhub/common"
import { type RaidHubInstanceExtended } from "~/services/raidhub/types"

export const assertValidPath = (instanceId: string) => {
    if (!/^\d+$/.test(instanceId)) {
        notFound()
    }
}

export const tryPrefetchActivity = reactRequestDedupe((instanceId: string) =>
    getRaidHubApi("/instance/{instanceId}", { instanceId }, null, undefined, pageReadFetch)
        .then(res => res.response)
        .catch(err => {
            if (err instanceof RaidHubError && err.errorCode === "InstanceNotFoundError") {
                return null
            } else {
                throw err
            }
        })
)

export const prefetchActivity = reactRequestDedupe(async (instanceId: string) => {
    const activity = await tryPrefetchActivity(instanceId)
    if (!activity) {
        notFound()
    }

    return activity
})

export const getMetaData = (activity: RaidHubInstanceExtended) => {
    const lowmanPrefix = activity.completed
        ? activity.playerCount === 1
            ? Tag.SOLO
            : activity.playerCount === 2
              ? Tag.DUO
              : activity.playerCount === 3
                ? Tag.TRIO
                : null
        : null
    const flawlessPrefix = activity.flawless ? "Flawless" : null

    const versionPrefix = activity.versionId === 1 ? null : activity.metadata.versionName

    const activityName = activity.metadata.isRaid
        ? activity.metadata.activityName
        : getPgcrShortActivityName(activity.metadata.activityName)

    const resultSuffix = activity.completed
        ? activity.fresh === false
            ? "checkpoint cleared on"
            : "completed on"
        : "attempted on"

    const raceLabel = formatLeaderboardRaceLabel(
        {
            isGauntletRace: activity.isGauntletRace,
            isDayOne: activity.isDayOne,
            isContest: activity.isContest,
            isPantheon: activity.isPantheon,
            versionId: activity.versionId,
            leaderboardRank: activity.leaderboardRank,
            versionName: activity.metadata.versionName
        },
        () => false
    )

    const placementSuffix =
        raceLabel ?? (activity.leaderboardRank ? `#${activity.leaderboardRank}` : null)

    const dateCompleted = new Date(activity.dateCompleted)

    const dateString = dateCompleted.toLocaleString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
        hour: "numeric",
        minute: "numeric",
        timeZone: "America/Los_Angeles",
        timeZoneName: "short"
    })

    const idTitle = [activityName, activity.instanceId].filter(Boolean).join(" ")

    const ogTitle = [
        lowmanPrefix,
        flawlessPrefix,
        activityName,
        `(${activity.metadata.versionName})`
    ]
        .filter(Boolean)
        .join(" ")

    const description = [
        lowmanPrefix,
        flawlessPrefix,
        versionPrefix,
        activityName,
        placementSuffix,
        resultSuffix,
        dateString
    ]
        .filter(Boolean)
        .join(" ")

    return {
        ogTitle,
        idTitle,
        description,
        dateString
    }
}
