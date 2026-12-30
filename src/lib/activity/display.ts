import {
    CUTTHROAT_SKULL_HASH,
    MASTER_VERSION_ID,
    PRESTIGE_VERSION_ID
} from "~/lib/manifest/elevatedDifficulties"
import { getPantheonDisplayName } from "~/lib/pgcr/formatting"
import { Tag } from "~/models/tag"

const LAST_WISH_ACTIVITY_ID = 4

export type ActivityDisplayInput = {
    activityId: number
    playerCount: number
    fresh: boolean | null
    flawless: boolean | null
    versionId: number
    isContest: boolean
    completed: boolean
    skullHashes: readonly number[]
}

export type ActivityDisplayContext = {
    getActivityString: (activityId: number) => string
    getVersionString: (versionId: number) => string
    hasVersion: (versionId: number) => boolean
    getCheckpointName: (activityId: number, versionId?: number) => string | null
    pantheonVersions: readonly number[]
}

export type ActivityDisplayParts = {
    title: string
    versionLabel: string | null
    tags: string[]
}

/** Version-specific labels (Challenge, etc.) that belong in the title, not attempt tags. */
const getIntrinsicVersionLabel = (
    versionId: number,
    versionName: string,
    isContest: boolean,
    hasVersion: boolean
): string | null => {
    if (isContest || versionId === MASTER_VERSION_ID) {
        return null
    }

    if (versionId === 1 || !hasVersion) {
        return null
    }

    return versionName
}

export const getActivityDisplayParts = (
    activity: ActivityDisplayInput,
    ctx: ActivityDisplayContext,
    opts?: {
        includeFresh?: boolean
        excludeTitle?: boolean
        /** History rows use the boss name alone; PGCR-style titles elsewhere. */
        pantheonTitleStyle?: "boss" | "full"
    }
): ActivityDisplayParts | null => {
    const activityName = ctx.getActivityString(activity.activityId)
    const versionName = ctx.getVersionString(activity.versionId)
    const isPantheon = ctx.pantheonVersions.includes(activity.versionId)
    const tags: string[] = []

    const wishWall =
        activity.activityId === LAST_WISH_ACTIVITY_ID &&
        activity.playerCount <= 2 &&
        activity.fresh &&
        activity.completed

    if (activity.completed) {
        if (activity.fresh && !activity.flawless && opts?.includeFresh) {
            tags.push(Tag.FRESH)
        }
        switch (activity.playerCount) {
            case 1:
                tags.push(Tag.SOLO)
                break
            case 2:
                tags.push(Tag.DUO)
                break
            case 3:
                tags.push(Tag.TRIO)
                break
        }
        if (activity.flawless) {
            tags.push(Tag.FLAWLESS)
        }
    }

    if (activity.versionId === MASTER_VERSION_ID) {
        tags.push(Tag.MASTER)
    } else if (activity.versionId === PRESTIGE_VERSION_ID && opts?.excludeTitle) {
        // A label with a title already carries Prestige as its version label
        tags.push(Tag.PRESTIGE)
    } else if (activity.isContest) {
        tags.push(Tag.CONTEST)
    }

    if (activity.skullHashes.includes(CUTTHROAT_SKULL_HASH)) {
        tags.push(Tag.CUTTHROAT)
    }

    if (wishWall) {
        tags.push(Tag.WISH_WALL)
    } else if (!activity.fresh && !activity.flawless) {
        if (activity.completed && activity.playerCount <= 3) {
            const checkpointName = ctx.getCheckpointName(activity.activityId, activity.versionId)
            if (checkpointName) {
                tags.push(checkpointName)
            }
        } else if (activity.playerCount > 3) {
            tags.push(Tag.CHECKPOINT)
        }
    }

    if (opts?.excludeTitle) {
        return tags.length > 0 ? { title: "", versionLabel: null, tags } : null
    }

    const baseTitle = isPantheon
        ? opts?.pantheonTitleStyle === "full"
            ? getPantheonDisplayName(activityName, versionName)
            : versionName
        : activityName

    const versionLabel = getIntrinsicVersionLabel(
        activity.versionId,
        versionName,
        activity.isContest,
        ctx.hasVersion(activity.versionId)
    )
    const showVersionLabel = versionLabel && !isPantheon ? versionLabel : null

    return { title: baseTitle, versionLabel: showVersionLabel, tags }
}

export const formatActivityDisplayParts = (
    { title, versionLabel, tags }: ActivityDisplayParts,
    opts?: {
        formatActivityVersion?: (activity: string, version: string) => string
        formatTags?: (tags: readonly string[]) => string
    }
): string => {
    const titleText = versionLabel
        ? (opts?.formatActivityVersion?.(title, versionLabel) ?? [title, versionLabel].join(" "))
        : title
    const formattedTags = opts?.formatTags?.(tags) ?? tags.join(" ")

    if (!titleText) {
        return formattedTags
    }
    if (!formattedTags) {
        return titleText
    }
    return `${titleText} ${formattedTags}`
}
