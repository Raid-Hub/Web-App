import { describe, expect, test } from "bun:test"
import { SITE_LANGUAGES, SiteLanguages } from "./siteLanguages"

describe("SiteLanguages.optionLabel", () => {
    test("writes the Spanish option in Spanish, not in the displayed language", () => {
        expect(SiteLanguages.optionLabel("es")).toBe("Español (traducido automáticamente)")
    })

    test("leaves English without an annotation", () => {
        expect(SiteLanguages.optionLabel("en")).toBe("English")
    })

    test("gives every language a native name and a non-blank note when it has one", () => {
        for (const id of SITE_LANGUAGES) {
            expect(SiteLanguages.labels[id].trim()).not.toBe("")
            const note = SiteLanguages.machineTranslatedNotes[id]
            if (note !== null) expect(note.trim()).not.toBe("")
        }
    })
})

describe("SiteLanguages.formattingLocale", () => {
    // Without this, an English browser shows "6 months ago" beside Spanish text.
    test("follows the chosen language over the browser", () => {
        expect(SiteLanguages.formattingLocale("en-US", "es")).toBe("es")
    })

    // Dropping the region would turn a Mexican viewer's dates into Spain's.
    test("keeps the browser's region when it speaks the chosen language", () => {
        expect(SiteLanguages.formattingLocale("es-MX", "es")).toBe("es-MX")
    })

    test("leaves the browser locale alone when no language is chosen", () => {
        expect(SiteLanguages.formattingLocale("de-DE", null)).toBe("de-DE")
    })
})
