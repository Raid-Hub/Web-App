"use client"

import { type ReactNode } from "react"
import { useRaidHubManifest } from "~/components/providers/RaidHubManifestManager"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { SpeedrunVariables, type RTABoardCategory } from "~/lib/speedrun/speedrun-com-mappings"
import speedrunLeaderboards from "~/messages/en/speedrun-leaderboards.json"
import { PageHeader } from "~/shad/page-header"

export const SpeedrunComBanner = (props: {
    raidId: number
    raidPath: string
    category?: RTABoardCategory
    actions?: ReactNode
}) => {
    const { t } = useTranslations("speedrun-leaderboards", speedrunLeaderboards)
    const { getActivityString } = useRaidHubManifest()

    const title = getActivityString(props.raidId)
    const subtitle = props.category
        ? SpeedrunVariables[props.raidPath].variable?.values[props.category]?.displayName
        : undefined

    return (
        <PageHeader
            label={t("label")}
            title={title}
            description={subtitle}
            actions={props.actions}
        />
    )
}
