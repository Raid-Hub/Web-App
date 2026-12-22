"use client"

import { match } from "@formatjs/intl-localematcher"
import { type DestinyManifestLanguage } from "bungie-net-core/manifest"
import { createContext, useContext, useEffect, useState, type ReactNode } from "react"
import { parseDevice, unknownDevice, type Device } from "~/lib/device"

function isSupportedLocaleTag(locale: string): boolean {
    const trimmed = locale.trim()
    return trimmed.length > 0 && /^[a-z]{2,3}(-[a-z0-9]+)*$/i.test(trimmed)
}

function sanitizeNavigatorLocales(locales: readonly string[]): string[] {
    return locales.filter(isSupportedLocaleTag)
}

const d2ManifestLocales = [
    "en",
    "fr",
    "de",
    "es",
    "es-mx",
    "it",
    "ja",
    "ko",
    "pl",
    "pt-br",
    "ru",
    "zh-chs",
    "zh-cht"
] as const satisfies DestinyManifestLanguage[]

const LanguageContext = createContext<
    | {
          locale: string
          manifestLanguage: DestinyManifestLanguage
          device: Device
      }
    | undefined
>(undefined)

export function LocaleManager(props: { children: ReactNode } | null) {
    const children = props?.children ?? null
    const [locale, setLocale] = useState<string>("en-US")
    const [device, setDevice] = useState<Device>(unknownDevice)
    const [manifestLanguage, setManifestLanguage] = useState<DestinyManifestLanguage>("en")

    useEffect(() => {
        const sanitizedLanguages = sanitizeNavigatorLocales(navigator.languages)
        const preferredLocale = sanitizeNavigatorLocales([navigator.language])[0] ?? "en-US"

        setLocale(preferredLocale)
        const matchedLanguage = match(
            sanitizedLanguages.length > 0 ? sanitizedLanguages : [preferredLocale],
            d2ManifestLocales.map(locale => {
                const transformedLocale = locale
                    .replace(/-chs$/i, "-Hans")
                    .replace(/-cht$/i, "-Hant")

                return transformedLocale
            }),
            "en"
        )
        setManifestLanguage(
            matchedLanguage
                .toLowerCase()
                .replace(/-hans$/i, "-chs")
                .replace(/-hant$/i, "-cht") as DestinyManifestLanguage
        )

        setDevice(parseDevice(navigator.userAgent))

        document.documentElement.setAttribute("lang", matchedLanguage)
    }, [])

    return (
        <LanguageContext.Provider
            value={{
                locale,
                manifestLanguage,
                device
            }}>
            {children}
        </LanguageContext.Provider>
    )
}

export const useLocale = () => {
    const context = useContext(LanguageContext)
    if (!context) throw new Error("useLocale must be used within a LocaleManager")
    return context
}
