"use client"

import { FoldHorizontal, UnfoldHorizontal } from "lucide-react"
import { createContext, useContext, useEffect, useState, type ReactNode } from "react"
import { safeGetItem, safeSetItem } from "~/lib/storage/safeStorage"
import { cn } from "~/lib/tw"
import { Button } from "~/shad/button"

const STORAGE_KEY = "leaderboard-narrow"

const WidthContext = createContext<{ narrow: boolean; toggle: () => void } | null>(null)

export const LeaderboardWidthProvider = (props: { children: ReactNode }) => {
    const [narrow, setNarrow] = useState(false)

    useEffect(() => {
        setNarrow(safeGetItem(STORAGE_KEY) === "1")
    }, [])

    const toggle = () => {
        setNarrow(current => {
            safeSetItem(STORAGE_KEY, current ? "0" : "1")
            return !current
        })
    }

    return (
        <WidthContext.Provider value={{ narrow, toggle }}>{props.children}</WidthContext.Provider>
    )
}

const useLeaderboardWidth = () => {
    const value = useContext(WidthContext)
    if (!value) throw new Error("useLeaderboardWidth must be used within LeaderboardWidthProvider")
    return value
}

export const LeaderboardWidthFrame = (props: { children: ReactNode }) => {
    const { narrow } = useLeaderboardWidth()

    return <div className={cn(narrow && "max-w-3xl")}>{props.children}</div>
}

export const LeaderboardWidthToggle = () => {
    const { narrow, toggle } = useLeaderboardWidth()

    return (
        <Button
            variant="ghost"
            size="icon"
            aria-label={narrow ? "Use full width" : "Use narrow width"}
            aria-pressed={narrow}
            title={narrow ? "Use full width" : "Use narrow width"}
            onClick={toggle}>
            {narrow ? <UnfoldHorizontal /> : <FoldHorizontal />}
        </Button>
    )
}
