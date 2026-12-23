"use client"

import { FoldHorizontal, UnfoldHorizontal } from "lucide-react"
import { createContext, useContext, useEffect, useState, type ReactNode } from "react"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { safeGetItem, safeSetItem } from "~/lib/storage/safeStorage"
import { cn } from "~/lib/tw"
import leaderboards from "~/messages/en/leaderboards.json"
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

    return <div className={cn(narrow && "max-w-xl")}>{props.children}</div>
}

export const LeaderboardWidthToggle = () => {
    const { narrow, toggle } = useLeaderboardWidth()
    const { t } = useTranslations("leaderboards", leaderboards)
    const label = t(narrow ? "width.full" : "width.narrow")

    return (
        <Button
            variant="ghost"
            size="icon"
            aria-label={label}
            aria-pressed={narrow}
            title={label}
            onClick={toggle}>
            {narrow ? <UnfoldHorizontal /> : <FoldHorizontal />}
        </Button>
    )
}
