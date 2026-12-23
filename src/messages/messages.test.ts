import { describe, expect, test } from "bun:test"
import { readdirSync } from "node:fs"
import path from "node:path"
import { MessageFormat } from "~/lib/i18n/messageFormat"
import { SITE_LANGUAGES } from "~/lib/i18n/siteLanguages"
import en from "./en.json"
import es from "./es.json"

const CATALOGS: Record<string, Record<string, string>> = { en, es }
const english = CATALOGS.en

describe("message catalogs", () => {
    test("every supported site language has a catalog file and every catalog file is a supported language", () => {
        const files = readdirSync(__dirname)
            .filter(name => name.endsWith(".json"))
            .map(name => path.basename(name, ".json"))
            .sort()
        expect(files).toEqual([...SITE_LANGUAGES].sort())
    })

    for (const [language, catalog] of Object.entries(CATALOGS).filter(([id]) => id !== "en")) {
        test(`${language} has exactly the keys English has`, () => {
            const missing = Object.keys(english).filter(key => !(key in catalog))
            const extra = Object.keys(catalog).filter(key => !(key in english))
            expect({ missing, extra }).toEqual({ missing: [], extra: [] })
        })

        test(`${language} messages use exactly the placeholders English uses`, () => {
            const mismatched = Object.keys(english)
                .filter(key => key in catalog)
                .filter(
                    key =>
                        MessageFormat.placeholders(english[key]).join() !==
                        MessageFormat.placeholders(catalog[key]).join()
                )
                .map(key => ({
                    key,
                    english: MessageFormat.placeholders(english[key]),
                    [language]: MessageFormat.placeholders(catalog[key])
                }))
            expect(mismatched).toEqual([])
        })
    }

    test("no message is empty, so a blank string never replaces a sentence", () => {
        const empty = Object.entries(CATALOGS).flatMap(([language, catalog]) =>
            Object.entries(catalog)
                .filter(([, message]) => message.trim() === "")
                .map(([key]) => `${language}:${key}`)
        )
        expect(empty).toEqual([])
    })
})
