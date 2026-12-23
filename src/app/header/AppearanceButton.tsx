"use client"

import { Palette } from "lucide-react"
import dynamic from "next/dynamic"
import { useState } from "react"

const AppearanceDialog = dynamic(() => import("./AppearanceDialog"), { ssr: false })

export const AppearanceButton = () => {
    const [opened, setOpened] = useState(false)
    const [open, setOpen] = useState(false)

    return (
        <>
            <button
                type="button"
                aria-label="Appearance settings"
                title="Appearance settings"
                className="text-muted-foreground hover:text-foreground cursor-pointer transition-colors"
                onClick={() => {
                    setOpened(true)
                    setOpen(true)
                }}>
                <Palette className="size-5" />
            </button>
            {opened && <AppearanceDialog open={open} onOpenChange={setOpen} />}
        </>
    )
}
