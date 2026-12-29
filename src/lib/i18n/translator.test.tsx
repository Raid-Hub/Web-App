import { describe, expect, test } from "bun:test"
import { renderToStaticMarkup } from "react-dom/server"
import accountMenuEn from "../../messages/en/account-menu.json"
import bannersEn from "../../messages/en/banners.json"
import footerEn from "../../messages/en/footer.json"
import accountMenuEs from "../../messages/es/account-menu.json"
import bannersEs from "../../messages/es/banners.json"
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

    test("selects plural categories using the requested locale", () => {
        const message =
            "{count, plural, one {# рейд} few {# рейда} many {# рейдов} other {# рейда}}"

        expect(MessageFormat.format(message, { count: 1 }, "ru")).toBe("1 рейд")
        expect(MessageFormat.format(message, { count: 2 }, "ru")).toBe("2 рейда")
        expect(MessageFormat.format(message, { count: 5 }, "ru")).toBe("5 рейдов")
        expect(MessageFormat.format(message, { count: 21 }, "ru")).toBe("21 рейд")
    })

    test("supports exact plural matches and keeps all nested placeholders discoverable", () => {
        const message = "{count, plural, =0 {No {kind}} one {# {kind}} other {# {kind}s}}"

        expect(MessageFormat.format(message, { count: 0, kind: "raid" })).toBe("No raid")
        expect(MessageFormat.format(message, { count: 2, kind: "raid" })).toBe("2 raids")
        expect(MessageFormat.placeholders(message)).toEqual(["count", "kind"])
    })
})

describe("Translator", () => {
    test("uses the translation when the catalog has the key", () => {
        expect(new Translator(accountMenuEn, accountMenuEs).text("logOut")).toBe("Cerrar sesión")
    })

    test("falls back to English text, not the raw key, when a catalog lacks a key", () => {
        const partial = new Translator(accountMenuEn, { logOut: "Cerrar sesión" })
        expect(partial.text("logIn")).toBe(accountMenuEn.logIn)
    })

    test("falls back to English text for every key while a namespace has not loaded", () => {
        expect(new Translator(accountMenuEn, {}).text("viewProfile")).toBe("View Profile")
    })

    test("falls back to English when a translation is blank", () => {
        expect(new Translator(accountMenuEn, { logIn: "" }).text("logIn")).toBe("Log In")
    })

    test("fills placeholders in a translated message", () => {
        expect(
            new Translator(bannersEn, bannersEs).text("destinyStatus.posted", {
                time: "hace 5 minutos"
            })
        ).toBe("Publicado hace 5 minutos")
    })

    test("rich messages put the given elements where the placeholders are", () => {
        const html = renderToStaticMarkup(
            <>{new Translator(footerEn, {}).rich("developedBy", { author: <b>Newo</b> })}</>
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
