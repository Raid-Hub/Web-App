import { describe, expect, test } from "bun:test"
import { PlayerReferences } from "./PlayerReference"

const destiny = "4611686018488107374"

describe("PlayerReferences.parse", () => {
    test("a Bungie membership id is not sent to RaidHub as a Destiny id", () => {
        expect(PlayerReferences.parse("9604645")).toEqual({
            kind: "bungie",
            membershipId: "9604645"
        })
    })

    test("a profile URL yields its Destiny id, not a vanity named profile", () => {
        expect(PlayerReferences.parse(` https://raidhub.io/profile/${destiny}?tab=raids `)).toEqual(
            {
                kind: "destiny",
                membershipId: destiny
            }
        )
    })

    test("both forms of vanity URL yield the slug", () => {
        const expected = { kind: "vanity", vanity: "newo" } as const
        expect(PlayerReferences.parse("raidhub.io/Newo/")).toEqual(expected)
        expect(PlayerReferences.parse("https://www.raidhub.io/user/newo")).toEqual(expected)
    })

    test("a player name or another site's link is searched, never resolved to a player", () => {
        for (const text of ["Newo#9010", "newo", "https://example.com/newo"]) {
            expect(PlayerReferences.parse(text)).toEqual({ kind: "name" })
        }
        expect(PlayerReferences.parse("raidhub.io/pgcr/123")).toEqual({ kind: "name" })
    })
})
