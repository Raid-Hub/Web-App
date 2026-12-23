import { describe, expect, test } from "bun:test"
import { renderToStaticMarkup } from "react-dom/server"
import en from "../../messages/en.json"
import es from "../../messages/es.json"
import { MessageFormat } from "./messageFormat"
import { SiteLanguages } from "./siteLanguages"
import { Translator } from "./translator"

describe("MessageFormat", () => {
    test("fills each placeholder and leaves a missing one visible instead of dropping it", () => {
        expect(MessageFormat.format("Posted {time} by {name}", { time: "2 hours ago" })).toBe(
            "Posted 2 hours ago by {name}"
        )
    })

    test("reads placeholder names regardless of order or repeats", () => {
        expect(MessageFormat.placeholders("{b} then {a} then {b}")).toEqual(["a", "b"])
    })
})

describe("Translator", () => {
    test("uses the translation when the catalog has the key", () => {
        expect(new Translator(es).text("accountMenu.logOut")).toBe("Cerrar sesión")
    })

    test("falls back to English text, not the raw key, when a catalog lacks a key", () => {
        const partial = new Translator({ "accountMenu.logOut": "Cerrar sesión" })
        expect(partial.text("accountMenu.logIn")).toBe(en["accountMenu.logIn"])
    })

    test("falls back to English when a translation is blank", () => {
        const blank = new Translator({ "accountMenu.logIn": "" })
        expect(blank.text("accountMenu.logIn")).toBe("Log In")
    })

    test("fills placeholders in a translated message", () => {
        expect(new Translator(es).text("destinyStatus.posted", { time: "hace 5 minutos" })).toBe(
            "Publicado hace 5 minutos"
        )
    })

    test("rich messages put the given elements where the placeholders are", () => {
        const html = renderToStaticMarkup(
            <>{Translator.english.rich("footer.developedBy", { author: <b>Newo</b> })}</>
        )
        expect(html).toBe("Developed by <b>Newo</b>")
    })
})

describe("SiteLanguages.parse", () => {
    test("accepts a language that has a catalog", () => {
        expect(SiteLanguages.parse("es")).toBe("es")
    })

    test("treats English, unknown languages and non-strings as English", () => {
        for (const value of ["en", "fr", "ES", "", null, undefined, 3, {}]) {
            expect(SiteLanguages.parse(value)).toBeNull()
        }
    })
})
