"use client"

import { useEffect } from "react"
import { AppearanceSettings } from "~/lib/storage/appearanceSettings"

export const AppearanceApplier = () => {
    useEffect(() => {
        AppearanceSettings.apply(AppearanceSettings.read())
    }, [])

    return null
}
