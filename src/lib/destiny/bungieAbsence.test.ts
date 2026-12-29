import { describe, expect, test } from "bun:test"
import { BungiePlatformError } from "~/models/BungieAPIError"
import { isMissingFromBungie, primaryMembership } from "./bungieAbsence"

const platformError = (ErrorCode: number) =>
    new BungiePlatformError(
        { ErrorCode, ErrorStatus: "x", Message: "x" } as never,
        200,
        "/Destiny2/LinkedProfiles/"
    )

const membership = (membershipId: string, dateLastPlayed: string, types = [3]) => ({
    membershipId,
    membershipType: 3,
    applicableMembershipTypes: types,
    dateLastPlayed
})

describe("isMissingFromBungie", () => {
    test.each([217, 622, 1601])("code %p means the record does not exist", code => {
        expect(isMissingFromBungie(platformError(code))).toBe(true)
    })

    test("maintenance is not absence, so a real page never answers 404 during it", () => {
        expect(isMissingFromBungie(platformError(5))).toBe(false)
    })

    test("a timeout is not absence", () => {
        expect(isMissingFromBungie(new DOMException("aborted", "AbortError"))).toBe(false)
    })
})

describe("primaryMembership", () => {
    test("picks the most recently played applicable membership", () => {
        const found = primaryMembership({
            profiles: [membership("1", "2024-01-01"), membership("2", "2025-01-01")],
            profilesWithErrors: []
        })
        expect(found?.membershipId).toBe("2")
    })

    test("an account with no applicable membership is absent", () => {
        expect(
            primaryMembership({
                profiles: [membership("1", "2024-01-01", [])],
                profilesWithErrors: []
            })
        ).toBeNull()
    })

    test("an empty answer with failed memberships is a failure, not a missing account", () => {
        expect(() =>
            primaryMembership({ profiles: [], profilesWithErrors: [{} as never] })
        ).toThrow(/could not load/)
    })
})
