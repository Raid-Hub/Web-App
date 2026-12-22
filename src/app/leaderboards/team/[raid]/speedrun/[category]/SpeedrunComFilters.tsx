"use client"

import { usePathname, useRouter, useSearchParams } from "next/navigation"
import {
    SpeedrunExpansions,
    speedrunAllExpansionsKey,
    type RTABoardCategory
} from "~/lib/speedrun/speedrun-com-mappings"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "~/shad/select"
import { useSpeedrunBoardSelection } from "./useSpeedrunBoardSelection"

const filterLabel = {
    version: "Version",
    ruleset: "Ruleset",
    patch: "Patch"
} as const

export const SpeedrunComFilters = (props: { raidPath: string; category?: RTABoardCategory }) => {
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
            "All expansions"
    ]
        .filter(Boolean)
        .join(" · ")

    return (
        <div className="flex flex-col items-center gap-2">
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
                    <span className="text-muted-foreground">Expansion</span>
                    <Select
                        value={selection.expansion}
                        onValueChange={value => setParam("expansion", value)}>
                        <SelectTrigger size="sm" aria-label="Expansion">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value={speedrunAllExpansionsKey}>All expansions</SelectItem>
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
                Showing: {activeBucket}
            </p>
        </div>
    )
}
