"use client"

import { type ReactNode } from "react"
import { useRaidHubManifest } from "~/components/providers/RaidHubManifestManager"
import { SpeedrunVariables, type RTABoardCategory } from "~/lib/speedrun/speedrun-com-mappings"
import { PageHeader } from "~/shad/page-header"

export const SpeedrunComBanner = (props: {
    raidId: number
    raidPath: string
    category?: RTABoardCategory
    actions?: ReactNode
}) => {
    const { getActivityString } = useRaidHubManifest()

    const title = getActivityString(props.raidId)
    const subtitle = props.category
        ? SpeedrunVariables[props.raidPath].variable?.values[props.category]?.displayName
        : undefined

    return (
        <PageHeader
            label="Speedrun Leaderboards"
            title={title}
            description={subtitle}
            actions={props.actions}
        />
    )
}
