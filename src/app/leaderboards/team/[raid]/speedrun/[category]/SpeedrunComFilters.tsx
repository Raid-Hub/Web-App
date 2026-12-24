"use client"

import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import {
    SpeedrunExpansions,
    speedrunAllExpansionsKey,
    type RTABoardCategory
} from "~/lib/speedrun/speedrun-com-mappings"
import speedrunLeaderboards from "~/messages/en/speedrun-leaderboards.json"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "~/shad/select"
import { useSpeedrunBoardSelection } from "./useSpeedrunBoardSelection"

export const SpeedrunComFilters = (props: { raidPath: string; category?: RTABoardCategory }) => {
    const { t } = useTranslations("speedrun-leaderboards", speedrunLeaderboards)
    const filterLabel = {
        version: t("filter.version"),
        ruleset: t("filter.ruleset"),
        patch: t("filter.patch")
    } as const
    const { board, selection } = useSpeedrunBoardSelection(props.raidPath, props.category)
    const router = useRouter()
    const pathname = usePathname()
    const searchParams = useSearchParams()

    const setParam = (key: string, value: string) => {
        const params = new URLSearchParams(searchParams.toString())
        params.set(key, value)
        const query = params.toString()
        router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false })
    }

    const activeBucket = [
        ...(board.mapping.filters ?? []).map(filter => {
            const key = selection[filter.kind]
            return key ? filter.values[key]?.displayName : undefined
        }),
        SpeedrunExpansions.find(expansion => expansion.key === selection.expansion)?.displayName ??
            t("filter.allExpansions")
    ]
        .filter(Boolean)
        .join(" · ")

    return (
        <div className="flex flex-col items-start gap-2">
            <div className="flex flex-wrap items-center justify-center gap-3">
                {(board.mapping.filters ?? []).map(filter => (
                    <label key={filter.kind} className="flex items-center gap-2 text-sm">
                        <span className="text-muted-foreground">{filterLabel[filter.kind]}</span>
                        <Select
                            value={selection[filter.kind]}
                            onValueChange={value => setParam(filter.kind, value)}>
                            <SelectTrigger size="sm" aria-label={filterLabel[filter.kind]}>
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                {Object.entries(filter.values).map(([key, value]) => (
                                    <SelectItem key={key} value={key}>
                                        {value.displayName}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </label>
                ))}
                <label className="flex items-center gap-2 text-sm">
                    <span className="text-muted-foreground">{t("filter.expansion")}</span>
                    <Select
                        value={selection.expansion}
                        onValueChange={value => setParam("expansion", value)}>
                        <SelectTrigger size="sm" aria-label={t("filter.expansion")}>
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value={speedrunAllExpansionsKey}>
                                {t("filter.allExpansions")}
                            </SelectItem>
                            {SpeedrunExpansions.map(expansion => (
                                <SelectItem key={expansion.key} value={expansion.key}>
                                    {expansion.displayName}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </label>
            </div>
            <p className="text-muted-foreground text-sm" data-testid="speedrun-active-bucket">
                {t("filter.showing", { bucket: activeBucket })}
            </p>
        </div>
    )
}
