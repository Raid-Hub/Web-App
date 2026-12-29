import { describe, expect, test } from "bun:test"
import { type RaidHubInstanceExtended } from "~/services/raidhub/types"
import { InstanceFactory } from "~/test/factories"
import { TagClearSearch } from "./TagClearSearch"

const OWNER = "1"
const classNames: Record<number, string> = { 10: "Titan", 20: "Hunter", 30: "Warlock" }
const search = new TagClearSearch(OWNER, hash => (hash === null ? "Unknown" : classNames[hash]))

const player = (
    membershipId: string,
    name: string,
    code: string,
    classHash: number,
    isExcludedTaxi = false
) => ({
    playerInfo: {
        membershipId,
        displayName: name,
        bungieGlobalDisplayName: name,
        bungieGlobalDisplayNameCode: code
    },
    characters: [{ characterId: `c${membershipId}`, classHash }],
    isExcludedTaxi
})

const team = (...players: ReturnType<typeof player>[]) =>
    ({ players }) as unknown as RaidHubInstanceExtended

const a = InstanceFactory.forPlayer({ instanceId: "a" })
const b = InstanceFactory.forPlayer({ instanceId: "b" })
const teams = new Map([
    ["a", team(player(OWNER, "Newo", "9010", 10), player("2", "Splitz", "1802", 30))],
    ["b", team(player(OWNER, "Newo", "9010", 10), player("3", "Knocker", "2629", 20))]
])

describe("TagClearSearch.search", () => {
    test("a lowercase teammate name finds the clear with that teammate, so a differently-cased query is not missed", () => {
        expect(search.search([a, b], teams, "knocker").visible.map(c => c.instanceId)).toEqual([
            "b"
        ])
    })

    test("the Bungie name code finds the clear, so two players with one name can be told apart", () => {
        expect(search.search([a, b], teams, "splitz#1802").visible.map(c => c.instanceId)).toEqual([
            "a"
        ])
        expect(search.search([a, b], teams, "#2629").visible.map(c => c.instanceId)).toEqual(["b"])
    })

    test("a class name finds clears where anyone played that class", () => {
        expect(search.search([a, b], teams, "warlock").visible.map(c => c.instanceId)).toEqual([
            "a"
        ])
        expect(search.search([a, b], teams, "titan").visible.map(c => c.instanceId)).toEqual([
            "a",
            "b"
        ])
    })

    test("the owner's own name does not match, because it is on every clear", () => {
        expect(search.search([a, b], teams, "newo").visible).toEqual([])
    })

    test("a clear whose team has not loaded stays visible while others are still loading, so a match is not hidden early", () => {
        const partial = new Map([["a", teams.get("a")!]])

        const result = search.search([a, b], partial, "knocker")

        expect(result.visible.map(c => c.instanceId)).toEqual(["b"])
        expect(result.loaded).toBe(1)
        expect(result.noMatch).toBe(false)
    })

    test("no match is reported only after every team has loaded", () => {
        const partial = new Map([["a", teams.get("a")!]])

        expect(search.search([a, b], partial, "nobody").noMatch).toBe(false)
        expect(search.search([a, b], teams, "nobody").noMatch).toBe(true)
    })

    test("a date typed into the search finds nothing, because only names and classes are searchable", () => {
        const dated = InstanceFactory.forPlayer({
            instanceId: "a",
            dateCompleted: "2024-01-10T10:10:00.000Z"
        })

        expect(search.search([dated], teams, "2024").visible).toEqual([])
    })

    test("an empty query shows every clear", () => {
        expect(search.search([a, b], new Map(), "  ").visible).toHaveLength(2)
    })

    test("the search hint uses a teammate and never the owner, so it never suggests searching for yourself", () => {
        expect(search.example(teams.get("a"))).toEqual({ name: "Splitz", className: "Warlock" })
    })

    test("the search hint is absent when no team has loaded, so the generic wording is used", () => {
        expect(search.example(undefined)).toBeNull()
    })

    test("an excluded taxi name does not find the clear, so a drop-in is not treated as a teammate", () => {
        const withTaxi = new Map([
            ["a", team(player(OWNER, "Newo", "9010", 10), player("9", "Cab", "0001", 20, true))]
        ])

        expect(search.search([a], withTaxi, "cab").visible).toEqual([])
        expect(search.example(withTaxi.get("a"))).toBeNull()
    })
})
