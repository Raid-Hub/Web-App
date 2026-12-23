import { describe, expect, test } from "bun:test"
import { existsSync, readFileSync, readdirSync } from "node:fs"
import path from "node:path"
import { MessageFormat } from "~/lib/i18n/messageFormat"
import { MESSAGE_NAMESPACES } from "~/lib/i18n/namespaces"
import { SITE_LANGUAGES } from "~/lib/i18n/siteLanguages"

type Catalog = Record<string, string>

class CatalogFiles {
    static namespacesOn(language: string): string[] {
        const directory = path.join(__dirname, language)
        if (!existsSync(directory)) return []
        return readdirSync(directory)
            .filter(name => name.endsWith(".json"))
            .map(name => path.basename(name, ".json"))
            .sort()
    }

    static read(language: string, namespace: string): Catalog {
        return JSON.parse(
            readFileSync(path.join(__dirname, language, `${namespace}.json`), "utf8")
        ) as Catalog
    }
}

const REGISTERED = [...MESSAGE_NAMESPACES].sort()
const TRANSLATED = SITE_LANGUAGES.filter(language => language !== "en")

describe("message catalog layout", () => {
    test("every registered namespace has an English file and every English file is registered", () => {
        expect(CatalogFiles.namespacesOn("en")).toEqual(REGISTERED)
    })

    for (const language of TRANSLATED) {
        test(`${language} has a file for exactly the namespaces English has`, () => {
            expect(CatalogFiles.namespacesOn(language)).toEqual(CatalogFiles.namespacesOn("en"))
        })
    }

    test("no catalog directory exists for a language the site does not support", () => {
        const directories = readdirSync(__dirname, { withFileTypes: true })
            .filter(entry => entry.isDirectory())
            .map(entry => entry.name)
            .sort()
        expect(directories).toEqual([...SITE_LANGUAGES].sort())
    })
})

describe("message catalog contents", () => {
    for (const language of TRANSLATED) {
        for (const namespace of REGISTERED) {
            test(`${language}/${namespace} has exactly the keys English has`, () => {
                const english = CatalogFiles.read("en", namespace)
                const catalog = CatalogFiles.read(language, namespace)
                expect({
                    missing: Object.keys(english).filter(key => !(key in catalog)),
                    extra: Object.keys(catalog).filter(key => !(key in english))
                }).toEqual({ missing: [], extra: [] })
            })

            test(`${language}/${namespace} messages use exactly the placeholders English uses`, () => {
                const english = CatalogFiles.read("en", namespace)
                const catalog = CatalogFiles.read(language, namespace)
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
    }

    test("no message is empty, so a blank string never replaces a sentence", () => {
        const empty = SITE_LANGUAGES.flatMap(language =>
            REGISTERED.flatMap(namespace =>
                Object.entries(CatalogFiles.read(language, namespace))
                    .filter(([, message]) => message.trim() === "")
                    .map(([key]) => `${language}/${namespace}:${key}`)
            )
        )
        expect(empty).toEqual([])
    })
})
