import { describe, expect, test } from "bun:test"
import { bungieIconUrl } from "./bungieImageUrls"

describe("bungieIconUrl", () => {
    test("does not put bungie.net in front of an icon hosted elsewhere", () => {
        const url = "https://cdn.raidhub.io/content/activity-modifiers/1913890629.png"
        expect(bungieIconUrl(url)).toBe(url)
    })

    test("still loads a manifest path from bungie.net", () => {
        expect(bungieIconUrl("/common/destiny2_content/icons/a.png")).toBe(
            "https://www.bungie.net/common/destiny2_content/icons/a.png"
        )
    })
})
