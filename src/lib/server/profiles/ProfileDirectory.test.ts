import { describe, expect, test } from "bun:test"
import { ProfileDirectory } from "./ProfileDirectory"

describe("ProfileDirectory.parseEmblemHash", () => {
    test("a profile with no stored choice reads as null, so the header keeps its current emblem", () => {
        expect(ProfileDirectory.parseEmblemHash(null)).toBeNull()
    })

    test("a stored hash larger than a signed 32-bit integer round-trips as a number", () => {
        expect(ProfileDirectory.parseEmblemHash("4294967295")).toBe(4294967295)
    })

    test.each(["", "abc", "-5", "1.5", "4294967296"])(
        "a stored value of %p reads as null instead of breaking a public profile",
        stored => {
            expect(ProfileDirectory.parseEmblemHash(stored)).toBeNull()
        }
    )
})
