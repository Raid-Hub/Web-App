"use client"

import { useSearchParams } from "next/navigation"
import {
    resolveSpeedrunBoard,
    type SpeedrunBoardSelection
} from "~/lib/speedrun/speedrun-com-board"
import { type RTABoardCategory } from "~/lib/speedrun/speedrun-com-mappings"

export const useSpeedrunBoardSelection = (raid: string, category?: RTABoardCategory) => {
    const searchParams = useSearchParams()
    const requested: SpeedrunBoardSelection = {
        version: searchParams.get("version") ?? undefined,
        ruleset: searchParams.get("ruleset") ?? undefined,
        patch: searchParams.get("patch") ?? undefined,
        expansion: searchParams.get("expansion") ?? undefined
    }
    const board = resolveSpeedrunBoard(raid, category, requested)
    const selection: SpeedrunBoardSelection = {
        expansion: board.expansionKey
    }
    for (const filter of board.filters) {
        selection[filter.kind] = filter.key
    }
    return { board, selection }
}
