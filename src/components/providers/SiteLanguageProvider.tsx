"use client"

import {
    createContext,
    useContext,
    useEffect,
    useMemo,
    useRef,
    useState,
    type ReactNode
} from "react"
import { SiteCatalogs } from "~/lib/i18n/siteCatalogs"
import { type SiteLanguage } from "~/lib/i18n/siteLanguages"
import { Translator, type Messages } from "~/lib/i18n/translator"
import { APPEARANCE_CHANGED_EVENT, AppearanceSettings } from "~/lib/storage/appearanceSettings"

type SiteLanguageState = { language: SiteLanguage; catalog: Partial<Messages> }

const english: SiteLanguageState = { language: "en", catalog: {} }

const SiteLanguageContext = createContext<{ language: SiteLanguage; translator: Translator }>({
    language: "en",
    translator: Translator.english
})

export function SiteLanguageProvider(props: { children: ReactNode }) {
    const [state, setState] = useState<SiteLanguageState>(english)
    const latestRequest = useRef(0)

    useEffect(() => {
        const sync = () => {
            const request = ++latestRequest.current
            const wanted = AppearanceSettings.read().siteLanguage
            if (wanted === null) {
                setState(english)
                return
            }
            SiteCatalogs.load(wanted)
                .then(catalog => {
                    if (request === latestRequest.current) setState({ language: wanted, catalog })
                })
                .catch(() => {
                    if (request === latestRequest.current) setState(english)
                })
        }
        sync()
        window.addEventListener(APPEARANCE_CHANGED_EVENT, sync)
        return () => window.removeEventListener(APPEARANCE_CHANGED_EVENT, sync)
    }, [])

    useEffect(() => {
        if (state.language === "en") return
        const previous = document.documentElement.lang
        document.documentElement.lang = state.language
        return () => {
            document.documentElement.lang = previous
        }
    }, [state.language])

    const value = useMemo(
        () => ({ language: state.language, translator: new Translator(state.catalog) }),
        [state]
    )

    return (
        <SiteLanguageContext.Provider value={value}>{props.children}</SiteLanguageContext.Provider>
    )
}

export const useTranslations = () => {
    const { language, translator } = useContext(SiteLanguageContext)
    return { t: translator.text, rich: translator.rich, language }
}
