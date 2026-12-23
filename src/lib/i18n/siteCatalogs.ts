import { type TranslatedSiteLanguage } from "./siteLanguages"
import { type Messages } from "./translator"

type Catalog = Partial<Messages>

export class SiteCatalogs {
    private static readonly loaders: Record<TranslatedSiteLanguage, () => Promise<Catalog>> = {
        es: () => import("../../messages/es.json").then(module => module.default)
    }

    private static readonly loaded = new Map<TranslatedSiteLanguage, Promise<Catalog>>()

    /** Fetches a language's message file once; a failed fetch is not remembered so a later switch can retry. */
    static load(language: TranslatedSiteLanguage): Promise<Catalog> {
        const cached = SiteCatalogs.loaded.get(language)
        if (cached) return cached
        const pending = SiteCatalogs.loaders[language]()
        pending.catch(() => SiteCatalogs.loaded.delete(language))
        SiteCatalogs.loaded.set(language, pending)
        return pending
    }
}
