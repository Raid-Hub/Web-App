import { describe, expect, test } from "bun:test"
import { filterClans } from "./filterClans"

const clans = [
    { clan: { name: "Raiders of the Lost Ark", callSign: "ROLA" } },
    { clan: { name: "Deep Stone Crew", callSign: "DSC" } },
    { clan: { name: "Last Wish", callSign: "WISH" } }
]

describe("filterClans", () => {
    test("does not miss clan names with different capitalization", () => {
        expect(filterClans(clans, "RAIDERS")).toEqual([clans[0]])
    })

    test("does not miss call signs with different capitalization", () => {
        expect(filterClans(clans, "dsc")).toEqual([clans[1]])
    })

    test("does not miss a match surrounded by query whitespace", () => {
        expect(filterClans(clans, "  wish ")).toEqual([clans[2]])
    })

    test("does not filter clans for a blank query", () => {
        expect(filterClans(clans, "   ")).toEqual(clans)
    })

    test("does not return clans when no name or call sign matches", () => {
        expect(filterClans(clans, "not a clan")).toEqual([])
    })
})
