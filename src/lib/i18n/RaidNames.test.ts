import { describe, expect, test } from "bun:test"
import spanish from "~/messages/es/raids.json"
import { RaidNames } from "./RaidNames"

const names = new RaidNames(key => spanish[key])

describe("RaidNames", () => {
    // The API spells names in English, so a missed lookup leaves the raid untranslated.
    test("translates a raid by the name the API sends", () => {
        expect(names.localize("Salvation's Edge")).toBe("Borde de la Salvación")
    })

    // A raid added to the API before the catalog must not render as blank or as a key.
    test("keeps the name of anything without a translation", () => {
        expect(names.localize("Some New Raid")).toBe("Some New Raid")
    })
})
