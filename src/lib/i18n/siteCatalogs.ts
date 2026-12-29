import { type MessageNamespace } from "./namespaces"
import { type TranslatedSiteLanguage } from "./siteLanguages"
import { type MessageCatalog } from "./translator"

export class SiteCatalogs {
    private static readonly loaders: Record<
        TranslatedSiteLanguage,
        (namespace: MessageNamespace) => Promise<MessageCatalog>
    > = {
        es: async namespace => {
            const loaded = (await import(`../../messages/es/${namespace}.json`)) as {
                default: MessageCatalog
            }
            return loaded.default
        }
    }

    private static readonly loaded = new Map<string, Promise<MessageCatalog>>()

    /** Fetches one namespace file once; a failed fetch is not remembered so a later request can retry. */
    static load(
        language: TranslatedSiteLanguage,
        namespace: MessageNamespace
    ): Promise<MessageCatalog> {
        const id = `${language}:${namespace}`
        const cached = SiteCatalogs.loaded.get(id)
        if (cached) return cached
        const pending = SiteCatalogs.loaders[language](namespace)
        pending.catch(() => SiteCatalogs.loaded.delete(id))
        SiteCatalogs.loaded.set(id, pending)
        return pending
    }
}
