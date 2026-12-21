import { describe, expect, test } from "bun:test"
import { getBungieDisplayName } from "./getBungieDisplayName"

const user = { membershipId: "4611686018488107374" }

describe("getBungieDisplayName", () => {
    test("pads the numeric code to four digits so Newo#0042 is not shown as Newo#42", () => {
        const name = getBungieDisplayName({
            ...user,
            bungieGlobalDisplayName: "Newo",
            bungieGlobalDisplayNameCode: 42
        })

        expect(name).toBe("Newo#0042")
    })

    test("excludeCode drops the code", () => {
        const name = getBungieDisplayName(
            { ...user, bungieGlobalDisplayName: "Newo", bungieGlobalDisplayNameCode: 42 },
            { excludeCode: true }
        )

        expect(name).toBe("Newo")
    })

    test("an empty display name falls back to the membership id", () => {
        expect(getBungieDisplayName({ ...user, displayName: "" })).toBe(user.membershipId)
    })
})
