"use client"

import { match } from "@formatjs/intl-localematcher"
import { type DestinyManifestLanguage } from "bungie-net-core/manifest"
import { createContext, useContext, useEffect, useState, type ReactNode } from "react"
import { parseDevice, unknownDevice, type Device } from "~/lib/device"
import { SiteLanguages, type TranslatedSiteLanguage } from "~/lib/i18n/siteLanguages"
import {
    APPEARANCE_CHANGED_EVENT,
    AppearanceSettings,
    MANIFEST_LANGUAGES
} from "~/lib/storage/appearanceSettings"

function isSupportedLocaleTag(locale: string): boolean {
    const trimmed = locale.trim()
    return trimmed.length > 0 && /^[a-z]{2,3}(-[a-z0-9]+)*$/i.test(trimmed)
}

function sanitizeNavigatorLocales(locales: readonly string[]): string[] {
    return locales.filter(isSupportedLocaleTag)
}

const LanguageContext = createContext<
    | {
          locale: string
          manifestLanguage: DestinyManifestLanguage
          browserManifestLanguage: DestinyManifestLanguage
          isManifestLanguageResolved: boolean
          device: Device
          isDeviceResolved: boolean
      }
    | undefined
>(undefined)

export function LocaleManager(props: { children: ReactNode } | null) {
    const children = props?.children ?? null
    const [browserLocale, setBrowserLocale] = useState<string>("en-US")
    const [siteLanguage, setSiteLanguage] = useState<TranslatedSiteLanguage | null>(null)
    const [device, setDevice] = useState<Device>(unknownDevice)
    const [isDeviceResolved, setIsDeviceResolved] = useState(false)
    const [browserManifestLanguage, setBrowserManifestLanguage] =
        useState<DestinyManifestLanguage>("en")
    const [override, setOverride] = useState<DestinyManifestLanguage | null>(null)
    const [isManifestLanguageResolved, setIsManifestLanguageResolved] = useState(false)
    const manifestLanguage = override ?? browserManifestLanguage
    const locale = SiteLanguages.formattingLocale(browserLocale, siteLanguage)

    useEffect(() => {
        const sanitizedLanguages = sanitizeNavigatorLocales(navigator.languages)
        const preferredLocale = sanitizeNavigatorLocales([navigator.language])[0] ?? "en-US"

        setBrowserLocale(preferredLocale)
        const matchedLanguage = match(
            sanitizedLanguages.length > 0 ? sanitizedLanguages : [preferredLocale],
            MANIFEST_LANGUAGES.map(locale => {
                const transformedLocale = locale
                    .replace(/-chs$/i, "-Hans")
                    .replace(/-cht$/i, "-Hant")

                return transformedLocale
            }),
            "en"
        )
        setBrowserManifestLanguage(
            matchedLanguage
                .toLowerCase()
                .replace(/-hans$/i, "-chs")
                .replace(/-hant$/i, "-cht") as DestinyManifestLanguage
        )

        setOverride(AppearanceSettings.read().manifestLanguage)
        setSiteLanguage(AppearanceSettings.read().siteLanguage)
        setIsManifestLanguageResolved(true)
        setDevice(parseDevice(navigator.userAgent))
        setIsDeviceResolved(true)

        document.documentElement.setAttribute("lang", matchedLanguage)
    }, [])

    useEffect(() => {
        const onChange = () => {
            setOverride(AppearanceSettings.read().manifestLanguage)
            setSiteLanguage(AppearanceSettings.read().siteLanguage)
        }
        window.addEventListener(APPEARANCE_CHANGED_EVENT, onChange)
        return () => window.removeEventListener(APPEARANCE_CHANGED_EVENT, onChange)
    }, [])

    return (
        <LanguageContext.Provider
            value={{
                locale,
                manifestLanguage,
                browserManifestLanguage,
                isManifestLanguageResolved,
                device,
                isDeviceResolved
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
