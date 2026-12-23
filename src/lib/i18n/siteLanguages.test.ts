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
