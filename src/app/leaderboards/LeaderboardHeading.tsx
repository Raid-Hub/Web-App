"use client"

import { type ReactNode } from "react"
import { useRaidHubManifest } from "~/components/providers/RaidHubManifestManager"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { useRaidNames } from "~/hooks/useRaidNames"
import leaderboards from "~/messages/en/leaderboards.json"
import { PageHeader } from "~/shad/page-header"

type LeaderboardMessageKey = keyof typeof leaderboards

const CATEGORY_KEYS = {
    clears: "category.clears",
    freshClears: "category.fullClears",
    "full-clears": "category.fullClears",
    sherpas: "category.sherpas",
    score: "category.score",
    speedrun: "category.speedrun",
    "world-first-rankings": "category.worldFirstRating",
    "in-raid-time": "category.inRaidTime"
} as const satisfies Record<string, LeaderboardMessageKey>

/** Names and categories arrive as data (manifest, route params); every other piece of text is translated here. */
export type LeaderboardHeadingProps = { actions: ReactNode } & (
    | { kind: "individualRaid"; category: string; raidName: string }
    | { kind: "global"; category: string }
    | { kind: "pantheon"; category: string; activityName: string; versionId: number }
    | { kind: "firstCompletions"; activityName: string; versionId: number; isPantheon: boolean }
    | { kind: "worldFirst"; raidName: string; mode: "challenge" | "contest" | "normal" }
    | { kind: "gauntletRace"; activityName: string; versionId: number }
)

export const LeaderboardHeading = (props: LeaderboardHeadingProps) => {
    const { t } = useTranslations("leaderboards", leaderboards)
    const raidNames = useRaidNames()
    const { getVersionString } = useRaidHubManifest()
    const versionName = "versionId" in props ? getVersionString(props.versionId) : ""

    const category = (value: string) =>
        t(CATEGORY_KEYS[value as keyof typeof CATEGORY_KEYS] ?? "category.unknown")

    switch (props.kind) {
        case "individualRaid":
            return (
                <PageHeader
                    label={t("heading.individual")}
                    title={category(props.category)}
                    description={raidNames.localize(props.raidName)}
                    actions={props.actions}
                />
            )
        case "global":
            return (
                <PageHeader
                    label={t("heading.global")}
                    title={category(props.category)}
                    actions={props.actions}
                />
            )
        case "pantheon":
            return (
                <PageHeader
                    label={raidNames.localize(props.activityName)}
                    title={versionName}
                    description={t("heading.categoryLeaderboard", {
                        category: category(props.category)
                    })}
                    actions={props.actions}
                />
            )
        case "firstCompletions":
            return (
                <PageHeader
                    label={
                        props.isPantheon
                            ? raidNames.localize(props.activityName)
                            : t("heading.firstCompletionsLabel")
                    }
                    title={props.isPantheon ? versionName : t("heading.firstCompletions")}
                    description={
                        props.isPantheon
                            ? t("heading.firstCompletions")
                            : t("heading.versionActivity", {
                                  version: versionName,
                                  activity: raidNames.localize(props.activityName)
                              })
                    }
                    actions={props.actions}
                />
            )
        case "worldFirst":
            return (
                <PageHeader
                    label={t("heading.worldFirst")}
                    title={raidNames.localize(props.raidName)}
                    description={t(`mode.${props.mode}`)}
                    actions={props.actions}
                />
            )
        case "gauntletRace":
            return (
                <PageHeader
                    label={raidNames.localize(props.activityName)}
                    title={versionName}
                    description={t("heading.gauntletRace")}
                    actions={props.actions}
                />
            )
    }
}
