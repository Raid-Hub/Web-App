import { TRPCError } from "@trpc/server"
import { describe, expect, test } from "bun:test"
import { assertOwnedMulti } from "./assertOwnedMulti"

const codeOf = (multi: { ownerId: string } | null) => {
    try {
        assertOwnedMulti(multi, "9010")
        return null
    } catch (error) {
        return error instanceof TRPCError ? error.code : error
    }
}

describe("assertOwnedMulti", () => {
    test("reports a missing multi as not found rather than as someone else's", () => {
        expect(codeOf(null)).toBe("NOT_FOUND")
    })

    test("refuses another user's multi", () => {
        expect(codeOf({ ownerId: "20000002" })).toBe("FORBIDDEN")
    })

    test("accepts the owner", () => {
        expect(codeOf({ ownerId: "9010" })).toBeNull()
    })
})
