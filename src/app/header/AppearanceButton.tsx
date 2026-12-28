"use client"

import { Palette } from "lucide-react"
import dynamic from "next/dynamic"
import { useState } from "react"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import header from "~/messages/en/header.json"

const AppearanceDialog = dynamic(() => import("./AppearanceDialog"), { ssr: false })

export const AppearanceButton = () => {
    const { t } = useTranslations("header", header)
    const [opened, setOpened] = useState(false)
    const [open, setOpen] = useState(false)

    return (
        <>
            <button
                type="button"
                aria-label={t("appearanceButton")}
                title={t("appearanceButton")}
                className="text-muted-foreground hover:text-foreground focus-visible:ring-ring flex w-12 cursor-pointer items-center justify-center transition-colors outline-none hover:bg-white/5 focus-visible:ring-2 focus-visible:ring-inset lg:w-14"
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
