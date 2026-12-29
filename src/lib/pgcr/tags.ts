import { getLeaderboardRaceBadges, type LeaderboardTagActivity } from "~/lib/pgcr/leaderboard-tag"
import { Tag } from "~/models/tag"

export interface PgcrTag {
    tag: Tag | string
    placement?: number | null
    key: string
}

export const getPgcrTags = (
    activity: LeaderboardTagActivity & { playerCount: number; flawless: boolean | null },
    isChallengeMode: (versionId: number) => boolean,
    hasAllFeats: boolean
): PgcrTag[] => {
    const tags: PgcrTag[] = getLeaderboardRaceBadges(activity, isChallengeMode).map(badge => ({
        tag: badge.label,
        placement: badge.placement,
        key: badge.key
    }))

    if (activity.playerCount === 1) tags.push({ tag: Tag.SOLO, key: "solo" })
    else if (activity.playerCount === 2) tags.push({ tag: Tag.DUO, key: "duo" })
    else if (activity.playerCount === 3) tags.push({ tag: Tag.TRIO, key: "trio" })
    if (activity.flawless) tags.push({ tag: Tag.FLAWLESS, key: "flawless" })
    if (hasAllFeats) tags.push({ tag: Tag.ALL_FEATS, key: "all-feats" })

    return tags
}

export const PGCR_TAG_MESSAGE_KEYS = {
    [Tag.SOLO]: "tag.solo",
    [Tag.DUO]: "tag.duo",
    [Tag.TRIO]: "tag.trio",
    [Tag.FLAWLESS]: "tag.flawless",
    [Tag.ALL_FEATS]: "tag.allFeats",
    [Tag.CHALLENGE]: "tag.challenge",
    [Tag.DAY_ONE]: "tag.dayOne",
    [Tag.GAUNTLET_RACE]: "tag.gauntletRace",
    [Tag.CONTEST]: "tag.contest"
} as const
