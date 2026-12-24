import { describe, expect, test } from "bun:test"
import { readFileSync } from "node:fs"
import path from "node:path"
import { AppearanceSettings, THEME_IDS } from "./appearanceSettings"

describe("AppearanceSettings.parse", () => {
    test("returns the shipped defaults for missing, non-JSON and non-object values instead of throwing", () => {
        for (const raw of [null, "", "{not json", "null", "42", '"dark"']) {
            expect(AppearanceSettings.parse(raw)).toEqual(AppearanceSettings.defaults)
        }
    })

    test("keeps a saved color and theme", () => {
        const parsed = AppearanceSettings.parse(
            JSON.stringify({ dotColors: { success: "#00ff88" }, theme: "forest" })
        )
        expect(parsed.dotColors.success).toBe("#00ff88")
        expect(parsed.theme).toBe("forest")
    })

    test("drops a color that is not a hex value so it cannot reach a CSS variable", () => {
        const parsed = AppearanceSettings.parse(
            JSON.stringify({
                dotColors: {
                    success: "red;background:url(x)",
                    fail: 123,
                    taxi: "#abc",
                    flawless: "#0A1b2C"
                }
            })
        )
        expect(parsed.dotColors).toEqual({ flawless: "#0A1b2C" })
    })

    test("falls back to the default theme for an unknown preset but keeps valid colors", () => {
        const parsed = AppearanceSettings.parse(
            JSON.stringify({ dotColors: { fail: "#112233" }, theme: "neon" })
        )
        expect(parsed.theme).toBe("default")
        expect(parsed.dotColors.fail).toBe("#112233")
    })
})

describe("AppearanceSettings site language", () => {
    test("keeps a supported site language and leaves the Destiny language alone", () => {
        const parsed = AppearanceSettings.parse(JSON.stringify({ siteLanguage: "es" }))
        expect(parsed.siteLanguage).toBe("es")
        expect(parsed.manifestLanguage).toBeNull()
    })

    test("keeps the Destiny language when the site language differs", () => {
        const parsed = AppearanceSettings.parse(
            JSON.stringify({ siteLanguage: "es", manifestLanguage: "de" })
        )
        expect(parsed.siteLanguage).toBe("es")
        expect(parsed.manifestLanguage).toBe("de")
    })

    test("an unsupported stored site language becomes English without dropping other fields", () => {
        const parsed = AppearanceSettings.parse(
            JSON.stringify({
                siteLanguage: "klingon",
                theme: "forest",
                manifestLanguage: "fr",
                profileCompact: true,
                dotColors: { fail: "#112233" }
            })
        )
        expect(parsed.siteLanguage).toBeNull()
        expect(parsed.theme).toBe("forest")
        expect(parsed.manifestLanguage).toBe("fr")
        expect(parsed.profileCompact).toBe(true)
        expect(parsed.dotColors).toEqual({ fail: "#112233" })
    })

    test("a non-string stored site language becomes English", () => {
        expect(
            AppearanceSettings.parse(JSON.stringify({ siteLanguage: 7 })).siteLanguage
        ).toBeNull()
    })
})

describe("AppearanceSettings dot colors", () => {
    test("paints a dot with the shipped color until an override is applied", () => {
        expect(AppearanceSettings.dotPaint("success")).toBe("var(--dot-success, #4CAF50)")
    })

    test("rejects an invalid color instead of storing it", () => {
        expect(
            AppearanceSettings.withDotColor(AppearanceSettings.defaults, "fail", "blue").dotColors
        ).toEqual({})
    })

    test("removing one override leaves the others in place", () => {
        let settings = AppearanceSettings.withDotColor(
            AppearanceSettings.defaults,
            "fail",
            "#111111"
        )
        settings = AppearanceSettings.withDotColor(settings, "taxi", "#222222")
        expect(AppearanceSettings.withoutDotColor(settings, "fail").dotColors).toEqual({
            taxi: "#222222"
        })
    })
})

describe("AppearanceSettings raid order", () => {
    test("keeps valid raid ids and drops junk entries without losing the theme or colors", () => {
        const parsed = AppearanceSettings.parse(
            JSON.stringify({
                dotColors: { fail: "#112233" },
                theme: "forest",
                raidOrder: [5, "x", 2.5, -1, null, 7]
            })
        )
        expect(parsed.raidOrder).toEqual([5, 7])
        expect(parsed.theme).toBe("forest")
        expect(parsed.dotColors.fail).toBe("#112233")
    })

    test("a non-array raid order falls back to the default order but keeps the theme", () => {
        const parsed = AppearanceSettings.parse(
            JSON.stringify({ theme: "mono", raidOrder: { 0: 5 } })
        )
        expect(parsed.raidOrder).toEqual([])
        expect(parsed.theme).toBe("mono")
    })

    test("settings saved before raid order existed parse with the default order", () => {
        expect(AppearanceSettings.parse(JSON.stringify({ theme: "crimson" })).raidOrder).toEqual([])
    })
})

describe("AppearanceSettings.parse manifestLanguage", () => {
    test("keeps a supported Destiny language", () => {
        expect(
            AppearanceSettings.parse(JSON.stringify({ manifestLanguage: "zh-cht" }))
                .manifestLanguage
        ).toBe("zh-cht")
    })

    test("an unsupported or non-string language falls back to the browser match instead of requesting a manifest Bungie does not ship", () => {
        for (const manifestLanguage of ["xx", "EN", 7, {}, ""]) {
            expect(
                AppearanceSettings.parse(JSON.stringify({ manifestLanguage })).manifestLanguage
            ).toBeNull()
        }
    })

    test("a bad language does not discard a valid theme and dot color saved beside it", () => {
        const parsed = AppearanceSettings.parse(
            JSON.stringify({
                manifestLanguage: "xx",
                theme: "mono",
                dotColors: { fail: "#112233" }
            })
        )
        expect(parsed.theme).toBe("mono")
        expect(parsed.dotColors.fail).toBe("#112233")
    })

    test("a value saved before the language existed reads as following the browser", () => {
        expect(
            AppearanceSettings.parse(JSON.stringify({ theme: "forest" })).manifestLanguage
        ).toBeNull()
    })
})

describe("AppearanceSettings profile layout", () => {
    test("keeps saved compact and full width choices", () => {
        const parsed = AppearanceSettings.parse(
            JSON.stringify({ profileCompact: true, profileFullWidth: true })
        )
        expect(parsed.profileCompact).toBe(true)
        expect(parsed.profileFullWidth).toBe(true)
    })

    test("values that are not booleans leave the layout at the default instead of turning compact on", () => {
        for (const bad of ["true", 1, {}, [], null]) {
            const parsed = AppearanceSettings.parse(
                JSON.stringify({ profileCompact: bad, profileFullWidth: bad })
            )
            expect(parsed.profileCompact).toBe(false)
            expect(parsed.profileFullWidth).toBe(false)
        }
    })

    test("a bad layout value does not discard the theme, order and language saved beside it", () => {
        const parsed = AppearanceSettings.parse(
            JSON.stringify({
                profileCompact: "yes",
                profileFullWidth: true,
                theme: "forest",
                raidOrder: [3, 4],
                manifestLanguage: "fr"
            })
        )
        expect(parsed.profileCompact).toBe(false)
        expect(parsed.profileFullWidth).toBe(true)
        expect(parsed.theme).toBe("forest")
        expect(parsed.raidOrder).toEqual([3, 4])
        expect(parsed.manifestLanguage).toBe("fr")
    })

    test("settings saved before the layout existed keep the standard profile", () => {
        const parsed = AppearanceSettings.parse(JSON.stringify({ theme: "mono" }))
        expect(parsed.profileCompact).toBe(false)
        expect(parsed.profileFullWidth).toBe(false)
    })
})

describe("AppearanceSettings pb goals", () => {
    test("a corrupt goal field falls back to no goals without touching the other saved settings", () => {
        const parsed = AppearanceSettings.parse(
            JSON.stringify({ theme: "forest", profileCompact: true, pbGoals: "fast" })
        )
        expect(parsed.pbGoals).toEqual({})
        expect(parsed.theme).toBe("forest")
        expect(parsed.profileCompact).toBe(true)
    })

    test("settings saved before goals existed load with no goals", () => {
        expect(AppearanceSettings.parse(JSON.stringify({ theme: "mono" })).pbGoals).toEqual({})
    })

    test("setting a goal for one raid and tier leaves the others, and removing it deletes only that one", () => {
        const first = AppearanceSettings.withPbGoal(
            AppearanceSettings.defaults,
            4,
            "master",
            6,
            1500
        )
        const both = AppearanceSettings.withPbGoal(first, 4, "normal", 3, 1800)
        expect(both.pbGoals).toEqual({ "4:master:6": 1500, "4:normal:3": 1800 })
        expect(AppearanceSettings.withoutPbGoal(both, 4, "master", 6).pbGoals).toEqual({
            "4:normal:3": 1800
        })
    })
})

describe("theme presets in global.css", () => {
    const css = readFileSync(path.join(__dirname, "../../app/global.css"), "utf8")

    test("every non-default theme sets its own tag pill colors so pills do not stay orange after a theme swap", () => {
        for (const id of THEME_IDS.filter(theme => theme !== "default")) {
            const block = css.match(new RegExp(`\\[data-theme="${id}"\\] \\{([^}]*)\\}`))?.[1]
            expect(block).toContain("--tag-orange:")
            expect(block).toContain("--tag-orange-foreground:")
        }
    })
})
