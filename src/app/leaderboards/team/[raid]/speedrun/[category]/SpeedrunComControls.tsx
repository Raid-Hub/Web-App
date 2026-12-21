"use client"

import Markdown from "react-markdown"
import { useDialog } from "~/components/Dialog"
import { DiscordIconOld } from "~/components/icons/DiscordIcon"
import RulesIcon from "~/components/icons/Rules"
import { SpeedrunIcon } from "~/components/icons/SpeedrunIcon"
import UploadIcon from "~/components/icons/Upload"
import { useRaidHubManifest } from "~/components/providers/RaidHubManifestManager"
import { SpeedrunVariables, type RTABoardCategory } from "~/lib/speedrun/speedrun-com-mappings"
import { useSpeedrunComRules } from "~/services/speedrun-com/useSpeedrunComRules"
import { Button } from "~/shad/button"
import { includedIn } from "~/util/helpers"
import { ExtLink, TooltipWrapper } from "../../../../LeaderboardSplashComponents"

export const SpeedrunComControls = (props: {
    raidId: number
    raidPath: string
    category?: RTABoardCategory
}) => {
    const { sunsetRaidIds, getActivityString } = useRaidHubManifest()
    const { Dialog: RulesDialog, open: openRules } = useDialog()

    const getURL = () => {
        const url = new URL("https://www.speedrun.com/destiny2")

        const categoryId = SpeedrunVariables[props.raidPath].categoryId
        const variable = SpeedrunVariables[props.raidPath].variable
        const id = props.category ? (variable?.values[props.category]?.id ?? null) : null
        url.searchParams.set(
            "x",
            `${categoryId}${variable && id ? `-${variable.variableId}.${id}` : ""}`
        )

        return url
    }

    const getSubmitRunURL = () => {
        const url = getURL()
        url.pathname += "/runs/new"
        url.searchParams.set("rules", "game")
        return url
    }

    const { data: rules } = useSpeedrunComRules({
        categoryId: SpeedrunVariables[props.raidPath]?.categoryId
    })

    return (
        <>
            <nav className="flex items-center gap-1">
                <TooltipWrapper id="src-page" title="Speedrun.com Page">
                    <Button variant="ghost" size="icon" asChild>
                        <ExtLink href={getURL()}>
                            <SpeedrunIcon className="size-5" />
                        </ExtLink>
                    </Button>
                </TooltipWrapper>
                <TooltipWrapper id="src-rules" title="Category Rules">
                    <Button variant="ghost" size="icon" onClick={openRules}>
                        <RulesIcon color="none" className="size-5 fill-current" />
                    </Button>
                </TooltipWrapper>
                {!includedIn(sunsetRaidIds, props.raidId) && (
                    <TooltipWrapper id="src-submit" title="Submit Run">
                        <Button variant="ghost" size="icon" asChild>
                            <ExtLink href={getSubmitRunURL()}>
                                <UploadIcon color="none" className="size-5 fill-current" />
                            </ExtLink>
                        </Button>
                    </TooltipWrapper>
                )}
                <TooltipWrapper id="src-discord" title="Speedrun Community Discord">
                    <Button variant="ghost" size="icon" asChild>
                        <ExtLink href="https://discord.gg/d2speedrun">
                            <DiscordIconOld color="none" className="size-5 fill-current" />
                        </ExtLink>
                    </Button>
                </TooltipWrapper>
            </nav>
            <RulesDialog className="max-w-200">
                <h2 className="text-lg font-semibold">
                    Submission Rules - {getActivityString(props.raidId)}
                </h2>
                <Markdown
                    components={{
                        h1: "h2",
                        h2: "h3",
                        h3: "h4"
                    }}>
                    {rules}
                </Markdown>
            </RulesDialog>
        </>
    )
}
