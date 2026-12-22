import { describe, expect, test } from "bun:test"
import {
    buildSpeedrunLeaderboardUrl,
    getSpeedrunBoardPath,
    isSpeedrunCategoryServed,
    resolveLegacySpeedrunRedirect,
    resolveSpeedrunBoard
} from "./speedrun-com-board"
import { SpeedrunRaidAliases, SpeedrunVariables } from "./speedrun-com-mappings"

describe("speedrun board mapping", () => {
    test("the camelCase desertPerpetual key is not served, and desertperpetual is", () => {
        expect(SpeedrunVariables.desertPerpetual).toBeUndefined()
        expect(SpeedrunVariables.desertperpetual?.categoryId).toBe("xk94rygd")
        expect(isSpeedrunCategoryServed("desertperpetual", "any-percent")).toBe(true)
        expect(isSpeedrunCategoryServed("desertperpetual", "any")).toBe(false)
    })

    test("Root of Nightmares standard uses the live Any% value, not the dead Historical value", () => {
        expect(SpeedrunVariables.rootofnightmares?.variable?.values.standard?.id).toBe("1dkzgmjl")
        expect(SpeedrunVariables.rootofnightmares?.variable?.values.standard?.id).not.toBe(
            "lx5v72r1"
        )
    })

    test("Salvation's Edge does not offer the dead Quad value", () => {
        expect(SpeedrunVariables.salvationsedge?.variable?.values).not.toHaveProperty("quad")
        expect(isSpeedrunCategoryServed("salvationsedge", "quad")).toBe(false)
    })

    test("Duo and Solo stay unmapped", () => {
        expect(isSpeedrunCategoryServed("vaultofglass", "duo")).toBe(false)
        expect(isSpeedrunCategoryServed("rootofnightmares", "solo")).toBe(false)
    })

    test("a default Vow board sends Unrestricted and leaves Expansion unset for all expansions", () => {
        const board = resolveSpeedrunBoard("vowofthedisciple", "standard")
        expect(board.filters).toEqual([
            {
                kind: "ruleset",
                variableId: "j840k64l",
                key: "unrestricted",
                valueId: "qznzvn8q"
            }
        ])
        expect(board.expansionKey).toBe("all")
        expect(board.expansionValueId).toBeUndefined()

        const { url } = buildSpeedrunLeaderboardUrl("vowofthedisciple", "standard")
        expect(url.searchParams.get("var-gnx2yo48")).toBe("q75vror1")
        expect(url.searchParams.get("var-j840k64l")).toBe("qznzvn8q")
        expect(url.searchParams.get("var-j846305l")).toBeNull()
    })

    test("Garden of Salvation defaults to Current Patch", () => {
        const { url } = buildSpeedrunLeaderboardUrl("gardenofsalvation", "standard")
        expect(url.searchParams.get("var-5lyy6ygl")).toBe("1pyo38k1")
    })

    test("Desert Perpetual defaults to Normal and Unrestricted and sends Category", () => {
        const { url } = buildSpeedrunLeaderboardUrl("desertperpetual", "any-percent")
        expect(url.searchParams.get("var-789eozql")).toBe("qvvwjw7q")
        expect(url.searchParams.get("var-ylq4y4zn")).toBe("ln8mp30l")
        expect(url.searchParams.get("var-9l7mzrql")).toBe("q5vwmd7l")
    })

    test("an explicit Expansion key is sent as that expansion value", () => {
        const { url } = buildSpeedrunLeaderboardUrl("kingsfall", "standard", {
            expansion: "echoes"
        })
        expect(url.searchParams.get("var-j846305l")).toBe("1pyn7wn1")
    })
})

describe("legacy speedrun URLs", () => {
    test("the old Desert Perpetual /any board lands on a served Desert Perpetual board", () => {
        const target = resolveLegacySpeedrunRedirect("desertperpetual", "any")
        expect(target).toBe("/leaderboards/team/desertperpetual/speedrun/any-percent")
        expect(isSpeedrunCategoryServed("desertperpetual", "any-percent")).toBe(true)
    })

    test("old /any URLs for single-board raids land on /all instead of a 404", () => {
        expect(resolveLegacySpeedrunRedirect("eaterofworlds", "any")).toBe(
            "/leaderboards/team/eaterofworlds/speedrun/all"
        )
    })

    test("the dead Salvation's Edge quad URL lands on trio", () => {
        expect(resolveLegacySpeedrunRedirect("salvationsedge", "quad")).toBe(
            "/leaderboards/team/salvationsedge/speedrun/trio"
        )
    })

    test("old /any for a raid without an any-percent value lands on its standard board", () => {
        expect(resolveLegacySpeedrunRedirect("vaultofglass", "any")).toBe(
            "/leaderboards/team/vaultofglass/speedrun/standard"
        )
    })

    test("Desert Perpetual Epic boards redirect to the Epic version of the Normal raid's board", () => {
        expect(SpeedrunRaidAliases.desertperpetualepic?.raid).toBe("desertperpetual")
        expect(resolveLegacySpeedrunRedirect("desertperpetualepic", "any-percent")).toBe(
            "/leaderboards/team/desertperpetual/speedrun/any-percent?version=epic"
        )
        expect(resolveLegacySpeedrunRedirect("desertperpetualepic", "any")).toBe(
            "/leaderboards/team/desertperpetual/speedrun/any-percent?version=epic"
        )
        expect(getSpeedrunBoardPath("desertperpetualepic", "trio")).toBe(
            "/leaderboards/team/desertperpetual/speedrun/trio?version=epic"
        )
    })

    test("served boards are not redirected and unknown categories stay 404", () => {
        expect(resolveLegacySpeedrunRedirect("leviathan", "standard")).toBeNull()
        expect(resolveLegacySpeedrunRedirect("eaterofworlds", "all")).toBeNull()
        expect(resolveLegacySpeedrunRedirect("salvationsedge", "solo")).toBeNull()
        expect(resolveLegacySpeedrunRedirect("notaraid", "any")).toBeNull()
    })

    test("every redirect target is a served board, so a redirect never leads to a 404", () => {
        const legacy = ["any", "quad", "trio-all-encounters", "standard", "any-percent", "all"]
        const raids = [...Object.keys(SpeedrunVariables), ...Object.keys(SpeedrunRaidAliases)]
        for (const raid of raids) {
            for (const category of legacy) {
                const target = resolveLegacySpeedrunRedirect(raid, category)
                if (!target) continue
                const [, , , targetRaid, , targetCategory] = new URL(
                    target,
                    "https://x.test"
                ).pathname.split("/")
                expect(isSpeedrunCategoryServed(targetRaid, targetCategory)).toBe(true)
            }
        }
    })
})
