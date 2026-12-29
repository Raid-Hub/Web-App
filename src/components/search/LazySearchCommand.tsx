"use client"

import dynamic from "next/dynamic"
import { useEffect, useState } from "react"
import { useSearchContext } from "./search-provider"

const SearchCommand = dynamic(() => import("./search-command").then(m => m.SearchCommand), {
    ssr: false
})

/** Fetches the search palette on first open and keeps it mounted so its query survives closing. */
export function LazySearchCommand() {
    const [open, setOpen] = useSearchContext()
    const [hasOpened, setHasOpened] = useState(false)

    useEffect(() => {
        if (open) setHasOpened(true)
    }, [open])

    useEffect(() => {
        const down = (e: KeyboardEvent) => {
            if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
                e.preventDefault()
                setOpen(open => !open)
            }
        }
        document.addEventListener("keydown", down)
        return () => {
            document.removeEventListener("keydown", down)
        }
    }, [setOpen])

    return hasOpened ? <SearchCommand /> : null
}
