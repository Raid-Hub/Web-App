import { describe, expect, test } from "bun:test"
import {
    buildSpeedrunLeaderboardUrl,
    isSpeedrunCategoryServed,
    resolveSpeedrunBoard
} from "./speedrun-com-board"
import { SpeedrunVariables } from "./speedrun-com-mappings"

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
