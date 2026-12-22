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

    const boardUrl = getURL().toString()
    const categoryId = SpeedrunVariables[props.raidPath].categoryId
    const { data: rules, error: rulesError } = useSpeedrunComRules({
        categoryId,
        boardUrl
    })

    return (
        <div className="flex flex-col items-center justify-center gap-4">
            <SpeedrunComFilters raidPath={props.raidPath} category={props.category} />
            <div className="static w-max max-w-full overflow-visible border border-[color-mix(in_srgb,var(--color-line-dark),#0000_40%)] bg-[color-mix(in_srgb,var(--color-surface-dark),#0000_40%)] p-2 transition-transform duration-100 ease-in-out">
                <nav className="flex items-center justify-center gap-3 self-end">
                    <TooltipWrapper id="src-page" title="Speedrun.com Page">
                        <ExtLink href={boardUrl}>
                            <SpeedrunIcon className="size-7" />
                        </ExtLink>
                    </TooltipWrapper>
                    <TooltipWrapper id="src-rules" title="Category Rules">
                        <RulesIcon sx={25} onClick={openRules} pointer />
                    </TooltipWrapper>
                    {!includedIn(sunsetRaidIds, props.raidId) && (
                        <TooltipWrapper id="src-submit" title="Submit Run">
                            <ExtLink href={getSubmitRunURL().toString()}>
                                <UploadIcon sx={25} />
                            </ExtLink>
                        </TooltipWrapper>
                    )}
                    <TooltipWrapper id="src-discord" title="Speedrun Community Discord">
                        <ExtLink href="https://discord.gg/d2speedrun">
                            <DiscordIconOld sx={25} color="white" />
                        </ExtLink>
                    </TooltipWrapper>
                </nav>
            </div>
            <RulesDialog style={{ maxWidth: "800px" }}>
                <h1> Submission Rules - {getActivityString(props.raidId)}</h1>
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
        </div>
    )
}
