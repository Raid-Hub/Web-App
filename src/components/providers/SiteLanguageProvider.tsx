"use client"

import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useState,
    useSyncExternalStore,
    type ReactNode
} from "react"
import { type MessageNamespace } from "~/lib/i18n/namespaces"
import { SiteCatalogs } from "~/lib/i18n/siteCatalogs"
import { type SiteLanguage } from "~/lib/i18n/siteLanguages"
import { Translator, type MessageCatalog } from "~/lib/i18n/translator"
import { APPEARANCE_CHANGED_EVENT, AppearanceSettings } from "~/lib/storage/appearanceSettings"

const SiteLanguageContext = createContext<{
    language: SiteLanguage
    catalogs: Record<string, MessageCatalog>
    request: (namespace: MessageNamespace) => void
}>({
    language: "en",
    catalogs: {},
    request: () => undefined
})

export function SiteLanguageProvider(props: { children: ReactNode }) {
    const [language, setLanguage] = useState<SiteLanguage>("en")
    const [catalogs, setCatalogs] = useState<Record<string, MessageCatalog>>({})

    useEffect(() => {
        const sync = () => setLanguage(AppearanceSettings.read().siteLanguage ?? "en")
        sync()
        window.addEventListener(APPEARANCE_CHANGED_EVENT, sync)
        return () => window.removeEventListener(APPEARANCE_CHANGED_EVENT, sync)
    }, [])

    useEffect(() => {
        if (language === "en") return
        const previous = document.documentElement.lang
        document.documentElement.lang = language
        return () => {
            document.documentElement.lang = previous
        }
    }, [language])

    const request = useCallback(
        (namespace: MessageNamespace) => {
            if (language === "en") return
            const id = `${language}:${namespace}`
            SiteCatalogs.load(language, namespace)
                .then(catalog =>
                    setCatalogs(prev => (id in prev ? prev : { ...prev, [id]: catalog }))
                )
                .catch(() => undefined)
        },
        [language]
    )

    const value = useMemo(() => ({ language, catalogs, request }), [language, catalogs, request])

    return (
        <SiteLanguageContext.Provider value={value}>{props.children}</SiteLanguageContext.Provider>
    )
}

/** The viewer's translation of one namespace, requested on demand; null until it has loaded. */
const useNamespaceCatalog = (namespace: MessageNamespace) => {
    const { language, catalogs, request } = useContext(SiteLanguageContext)
    useEffect(() => request(namespace), [request, namespace])
    return { language, catalog: catalogs[`${language}:${namespace}`] ?? null }
}

const subscribeNever = () => () => undefined

const useHydrated = () =>
    useSyncExternalStore(
        subscribeNever,
        () => true,
        () => false
    )

/** Locale for formatted values; English until hydrated, to match the server HTML. */
export const useFormatLocale = () => {
    const { language } = useContext(SiteLanguageContext)
    return useHydrated() ? language : "en"
}

export const useTranslations = <English extends MessageCatalog>(
    namespace: MessageNamespace,
    english: English
) => {
    const { language, catalog } = useNamespaceCatalog(namespace)
    // A boundary that hydrates after its catalog arrived must still render English first: React does not repair attribute mismatches against the English server HTML.
    const hydrated = useHydrated()
    const translator = useMemo(
        () => new Translator(english, hydrated ? (catalog ?? {}) : {}, language),
        [english, catalog, hydrated, language]
    )
    return { t: translator.text, rich: translator.rich, language }
}
