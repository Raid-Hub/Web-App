export const SITE_LANGUAGES = ["en", "es"] as const
export type SiteLanguage = (typeof SITE_LANGUAGES)[number]

/** Languages a viewer can opt into; English is the default and is stored as null. */
export type TranslatedSiteLanguage = Exclude<SiteLanguage, "en">

export class SiteLanguages {
    static readonly labels: Record<SiteLanguage, string> = {
        en: "English",
        es: "Español"
    }

    /** Written in each language's own words; null means the site text is not machine translated. */
    static readonly machineTranslatedNotes: Record<SiteLanguage, string | null> = {
        en: null,
        es: "traducido automáticamente"
    }

    /** The picker text for a language, entirely in that language regardless of the displayed one. */
    static optionLabel(id: SiteLanguage): string {
        const note = SiteLanguages.machineTranslatedNotes[id]
        return note === null ? SiteLanguages.labels[id] : `${SiteLanguages.labels[id]} (${note})`
    }

    /** Dates follow the chosen language, keeping the browser's region when both speak it. */
    static formattingLocale(browserLocale: string, chosen: TranslatedSiteLanguage | null): string {
        if (chosen === null || browserLocale.split("-")[0] === chosen) return browserLocale
        return chosen
    }

    /** Maps a stored value to an opted-in language; English, unknown and malformed values give null. */
    static parse(value: unknown): TranslatedSiteLanguage | null {
        const language = SITE_LANGUAGES.find(id => id === value)
        return language === undefined || language === "en" ? null : language
    }
}
