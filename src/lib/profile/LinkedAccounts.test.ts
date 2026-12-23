import { describe, expect, it } from "bun:test"
import { LinkedAccounts, type LinkedAccount } from "./LinkedAccounts"

const xbox: LinkedAccount = {
    membershipId: "4611686018436996867",
    membershipType: 1,
    dateLastPlayed: "2022-02-28T20:01:45Z",
    applicableMembershipTypes: [1]
}
const steam: LinkedAccount = {
    membershipId: "4611686018470911768",
    membershipType: 3,
    dateLastPlayed: "2026-07-25T03:40:50Z",
    applicableMembershipTypes: [5, 6, 3]
}
/** Replaced by cross save: it has no platforms left to play on. */
const retired: LinkedAccount = {
    membershipId: "4611686018508654051",
    membershipType: 2,
    dateLastPlayed: "2026-08-01T00:00:00Z",
    applicableMembershipTypes: []
}

describe("LinkedAccounts.newerThan", () => {
    it("points an abandoned account at the one the player moved to", () => {
        expect(LinkedAccounts.newerThan([steam, xbox], xbox.membershipId)).toBe(steam)
    })

    it("does not tell the current account that it is out of date", () => {
        expect(LinkedAccounts.newerThan([xbox, steam], steam.membershipId)).toBeNull()
    })

    it("never sends a visitor to an account that cross save retired", () => {
        expect(LinkedAccounts.newerThan([steam, retired], steam.membershipId)).toBeNull()
    })

    it("shows no notice before Bungie has answered", () => {
        expect(LinkedAccounts.newerThan(undefined, xbox.membershipId)).toBeNull()
    })
})

describe("LinkedAccounts.historyIds", () => {
    it("keeps the newer account's clears off an older account's page", () => {
        expect(LinkedAccounts.historyIds([steam, xbox], xbox.membershipId)).toEqual([
            xbox.membershipId
        ])
    })

    it("keeps old clears on the current account's page", () => {
        expect(LinkedAccounts.historyIds([steam, xbox], steam.membershipId)).toEqual([
            steam.membershipId,
            xbox.membershipId
        ])
    })

    it("loads the viewed account before Bungie has answered", () => {
        expect(LinkedAccounts.historyIds(undefined, xbox.membershipId)).toEqual([xbox.membershipId])
    })
})
