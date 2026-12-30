import { describe, expect, test } from "bun:test"
import { resolveModifiers } from "./modifiers"

const definition = (hash: number, name: string, iconPath: string | null = `/${name}.png`) => ({
    hash,
    name,
    description: "",
    iconPath
})

const definitions = [definition(1, "Arc"), definition(2, "Strand"), definition(3, "Iconless", null)]

describe("resolveModifiers", () => {
    test("returns the run's modifiers in the order the run lists them", () => {
        expect(resolveModifiers([2, 1], definitions).map(m => m.name)).toEqual(["Strand", "Arc"])
    })

    test("leaves out a hash with no name rather than showing a blank", () => {
        expect(resolveModifiers([9, 3, 1], definitions).map(m => m.name)).toEqual([
            "Iconless",
            "Arc"
        ])
    })

    test("shows nothing for a run without recorded modifiers", () => {
        expect(resolveModifiers(null, definitions)).toEqual([])
    })
})
