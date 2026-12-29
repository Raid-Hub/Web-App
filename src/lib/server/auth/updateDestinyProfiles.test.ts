import { describe, expect, mock, test } from "bun:test"

void mock.module("server-only", () => ({}))
// Nothing here may reach the database, so any use of it fails the test
void mock.module("~/lib/server/prisma", () => ({ prisma: {} }))
const { updateDestinyProfiles } = await import("./updateDestinyProfiles")

describe("updateDestinyProfiles", () => {
    test("stores nothing for a Bungie account that has no Destiny profile", async () => {
        const linked = {
            profiles: [],
            bnetMembership: {
                membershipId: "1",
                membershipType: 254,
                displayName: "guardian",
                iconPath: "/icon.png"
            }
        } as unknown as Parameters<typeof updateDestinyProfiles>[0]

        expect(await updateDestinyProfiles(linked)).toEqual([])
    })
})
