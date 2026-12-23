export const SITE_LANGUAGES = ["en", "es"] as const
export type SiteLanguage = (typeof SITE_LANGUAGES)[number]

/** Languages a viewer can opt into; English is the default and is stored as null. */
export type TranslatedSiteLanguage = Exclude<SiteLanguage, "en">

export class SiteLanguages {
    static readonly labels: Record<SiteLanguage, string> = {
        en: "English",
        es: "Español"
    }

    static readonly machineTranslated: Record<SiteLanguage, boolean> = {
        en: false,
        es: true
    }

    /** Maps a stored value to an opted-in language; English, unknown and malformed values give null. */
    static parse(value: unknown): TranslatedSiteLanguage | null {
        const language = SITE_LANGUAGES.find(id => id === value)
        return language === undefined || language === "en" ? null : language
    }
}
