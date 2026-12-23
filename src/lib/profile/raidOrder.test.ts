import { describe, expect, test } from "bun:test"
import { RaidOrder } from "./raidOrder"

const DEFAULT = [1, 2, 3, 4]

describe("RaidOrder.apply", () => {
    test("an empty preference leaves today's order, so a viewer who never reordered sees no change", () => {
        expect(RaidOrder.apply(DEFAULT, [])).toEqual(DEFAULT)
    })

    test("drops a stored raid id that no longer exists instead of rendering a phantom card", () => {
        expect(RaidOrder.apply(DEFAULT, [99, 3, 1])).toEqual([3, 1, 2, 4])
    })

    test("a raid added after the preference was saved still shows, after the listed ones in default position", () => {
        expect(RaidOrder.apply([1, 2, 3, 4, 5], [4, 2])).toEqual([4, 2, 1, 3, 5])
    })

    test("a duplicated stored id does not render a raid twice", () => {
        expect(RaidOrder.apply(DEFAULT, [2, 2, 3])).toEqual([2, 3, 1, 4])
    })
})

describe("RaidOrder.move", () => {
    test("moving up swaps with the neighbour in the displayed order, not the stored list", () => {
        expect(RaidOrder.move(DEFAULT, [], 3, -1)).toEqual([1, 3, 2, 4])
        expect(RaidOrder.move(DEFAULT, [4], 1, -1)).toEqual([1, 4, 2, 3])
    })

    test("moving past either end changes nothing", () => {
        expect(RaidOrder.move(DEFAULT, [], 1, -1)).toEqual(DEFAULT)
        expect(RaidOrder.move(DEFAULT, [], 4, 1)).toEqual(DEFAULT)
    })

    test("an unknown raid id cannot be moved into the list", () => {
        expect(RaidOrder.move(DEFAULT, [], 99, 1)).toEqual(DEFAULT)
    })
})
