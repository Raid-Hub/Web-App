"use client"

import dynamic from "next/dynamic"
import { useState } from "react"
import { useDialog } from "~/components/Dialog"
import { DiscordIconOld } from "~/components/icons/DiscordIcon"
import RulesIcon from "~/components/icons/Rules"
import { SpeedrunIcon } from "~/components/icons/SpeedrunIcon"
import UploadIcon from "~/components/icons/Upload"
import { useRaidHubManifest } from "~/components/providers/RaidHubManifestManager"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { includedIn } from "~/lib/helpers"
import { buildSpeedrunComPageUrl } from "~/lib/speedrun/speedrun-com-board"
import { SpeedrunVariables, type RTABoardCategory } from "~/lib/speedrun/speedrun-com-mappings"
import speedrunLeaderboards from "~/messages/en/speedrun-leaderboards.json"
import { useSpeedrunComRules } from "~/services/speedrun-com/useSpeedrunComRules"
import { Button } from "~/shad/button"
import { ExtLink, TooltipWrapper } from "../../../../LeaderboardSplashComponents"
import { SpeedrunComFilters } from "./SpeedrunComFilters"
import { useSpeedrunBoardSelection } from "./useSpeedrunBoardSelection"

const Markdown = dynamic(() => import("react-markdown"), { ssr: false })

export const SpeedrunComControls = (props: {
    raidId: number
    raidPath: string
    category?: RTABoardCategory
}) => {
    const { t } = useTranslations("speedrun-leaderboards", speedrunLeaderboards)
    const { sunsetRaidIds, getActivityString } = useRaidHubManifest()
    const { Dialog: RulesDialog, open: openRules } = useDialog()
    const [hasOpenedRules, setHasOpenedRules] = useState(false)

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
                <TooltipWrapper id="src-page" title={t("link.page")}>
                    <Button variant="ghost" size="icon" asChild>
                        <ExtLink href={getURL().toString()}>
                            <SpeedrunIcon className="size-5" />
                        </ExtLink>
                    </Button>
                </TooltipWrapper>
                <TooltipWrapper id="src-rules" title={t("link.rules")}>
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => {
                            setHasOpenedRules(true)
                            openRules()
                        }}>
                        <RulesIcon color="none" className="size-5 fill-current" />
                    </Button>
                </TooltipWrapper>
                {!includedIn(sunsetRaidIds, props.raidId) && (
                    <TooltipWrapper id="src-submit" title={t("link.submit")}>
                        <Button variant="ghost" size="icon" asChild>
                            <ExtLink href={getSubmitRunURL().toString()}>
                                <UploadIcon color="none" className="size-5 fill-current" />
                            </ExtLink>
                        </Button>
                    </TooltipWrapper>
                )}
                <TooltipWrapper id="src-discord" title={t("link.discord")}>
                    <Button variant="ghost" size="icon" asChild>
                        <ExtLink href="https://discord.gg/d2speedrun">
                            <DiscordIconOld color="none" className="size-5 fill-current" />
                        </ExtLink>
                    </Button>
                </TooltipWrapper>
            </nav>
            <RulesDialog className="max-w-200">
                <h2 className="text-lg font-semibold">
                    {t("rules.title", { raid: getActivityString(props.raidId) })}
                </h2>
                {rulesError ? (
                    <p>
                        {rulesError instanceof Error
                            ? t("rules.errorWithMessage", { message: rulesError.message })
                            : t("rules.error")}
                    </p>
                ) : hasOpenedRules ? (
                    <Markdown
                        components={{
                            h1: "h2",
                            h2: "h3",
                            h3: "h4"
                        }}>
                        {rules}
                    </Markdown>
                ) : null}
            </RulesDialog>
        </>
    )
}
