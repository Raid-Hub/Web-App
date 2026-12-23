import { describe, expect, test } from "bun:test"
import { ProfileEmblem } from "./ProfileEmblem"

const equipped = {
    equippedHash: 111,
    equippedIconPath: "/icons/equipped.jpg",
    fallbackIconPath: "/icons/raidhub.jpg"
}

describe("ProfileEmblem.resolve", () => {
    test("a chosen emblem changes the banner but the picture stays the equipped emblem", () => {
        const { bannerHash, iconPath } = ProfileEmblem.resolve({ ...equipped, preferredHash: 222 })

        expect(bannerHash).toBe(222)
        expect(iconPath).toBe("/icons/equipped.jpg")
    })

    test("with no choice the banner and picture are the equipped emblem, as before the selector", () => {
        for (const preferredHash of [null, undefined]) {
            const { bannerHash, iconPath } = ProfileEmblem.resolve({ ...equipped, preferredHash })

            expect(bannerHash).toBe(111)
            expect(iconPath).toBe("/icons/equipped.jpg")
        }
    })

    test("a private profile with no equipped emblem keeps the RaidHub icon even when an emblem is chosen", () => {
        const { iconPath } = ProfileEmblem.resolve({
            preferredHash: 222,
            equippedHash: undefined,
            equippedIconPath: undefined,
            fallbackIconPath: "/icons/raidhub.jpg"
        })

        expect(iconPath).toBe("/icons/raidhub.jpg")
    })
})
