import { describe, expect, test } from "bun:test"
import { ModifierArt } from "./ModifierArt"

describe("ModifierArt", () => {
    test("inlines an icon Bungie still serves", async () => {
        const art = new ModifierArt(async () => new Response(new Uint8Array([1, 2, 3])))

        expect(await art.find("/icon.png")).toBe("data:image/png;base64,AQID")
    })

    test("has no image for a deleted or unreachable icon, so it cannot break the preview", async () => {
        const deleted = new ModifierArt(async () => new Response(null, { status: 404 }))
        const unreachable = new ModifierArt(async () => {
            throw new Error("timeout")
        })

        expect(await deleted.find("/icon.png")).toBeNull()
        expect(await unreachable.find("/icon.png")).toBeNull()
        expect(await deleted.find(null)).toBeNull()
    })
})
