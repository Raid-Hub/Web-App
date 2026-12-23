"use client"

import Markdown from "react-markdown"
import { useDialog } from "~/components/Dialog"
import { DiscordIconOld } from "~/components/icons/DiscordIcon"
import RulesIcon from "~/components/icons/Rules"
import { SpeedrunIcon } from "~/components/icons/SpeedrunIcon"
import UploadIcon from "~/components/icons/Upload"
import { useRaidHubManifest } from "~/components/providers/RaidHubManifestManager"
import { includedIn } from "~/lib/helpers"
import { buildSpeedrunComPageUrl } from "~/lib/speedrun/speedrun-com-board"
import { SpeedrunVariables, type RTABoardCategory } from "~/lib/speedrun/speedrun-com-mappings"
import { useSpeedrunComRules } from "~/services/speedrun-com/useSpeedrunComRules"
import { Button } from "~/shad/button"
import { ExtLink, TooltipWrapper } from "../../../../LeaderboardSplashComponents"
import { SpeedrunComFilters } from "./SpeedrunComFilters"
import { useSpeedrunBoardSelection } from "./useSpeedrunBoardSelection"

export const SpeedrunComControls = (props: {
    raidId: number
    raidPath: string
    category?: RTABoardCategory
}) => {
    const { sunsetRaidIds, getActivityString } = useRaidHubManifest()
    const { Dialog: RulesDialog, open: openRules } = useDialog()

    const { selection } = useSpeedrunBoardSelection(props.raidPath, props.category)

    const getURL = () => buildSpeedrunComPageUrl(props.raidPath, props.category, selection)

    const getSubmitRunURL = () => {
        const url = getURL()
        url.pathname += "/runs/new"
        url.searchParams.set("rules", "game")
        return url
    }

    const { data: rules, error: rulesError } = useSpeedrunComRules({
        categoryId: SpeedrunVariables[props.raidPath].categoryId,
        boardUrl: getURL().toString()
    })

    return (
        <>
            <SpeedrunComFilters raidPath={props.raidPath} category={props.category} />
            <nav className="flex items-center gap-1">
                <TooltipWrapper id="src-page" title="Speedrun.com Page">
                    <Button variant="ghost" size="icon" asChild>
                        <ExtLink href={getURL().toString()}>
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
                            <ExtLink href={getSubmitRunURL().toString()}>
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
                {rulesError ? (
                    <p>
                        Could not load category rules
                        {rulesError instanceof Error ? `: ${rulesError.message}` : "."}
                    </p>
                ) : (
                    <Markdown
                        components={{
                            h1: "h2",
                            h2: "h3",
                            h3: "h4"
                        }}>
                        {rules}
                    </Markdown>
                )}
            </RulesDialog>
        </>
    )
}
