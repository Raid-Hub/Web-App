import { describe, expect, test } from "bun:test"
import { resolveConfirmedSpeedrunIdentities } from "./speedrun-com-mappings"

describe("confirmed Speedrun.com identities", () => {
    test("two RaidHub users claiming the same Speedrun.com username do not resolve to either", () => {
        const linkedIdentities = [
            {
                speedrunPlayerId: "2p7z9n1q",
                username: "Guardian",
                destinyMembershipId: "4611686018488107374"
            },
            {
                speedrunPlayerId: "7m4k2x8r",
                username: "Guardian",
                destinyMembershipId: "4611686018488107375"
            }
        ]

        expect(
            resolveConfirmedSpeedrunIdentities(["2p7z9n1q", "7m4k2x8r"], linkedIdentities, [
                "Guardian",
                "Guardian"
            ])
        ).toEqual(new Map())
    })

    test("a uniquely claimed linked account resolves only for its Speedrun.com player ID", () => {
        expect(
            resolveConfirmedSpeedrunIdentities(
                ["2p7z9n1q"],
                [
                    {
                        speedrunPlayerId: "2p7z9n1q",
                        username: "Guardian",
                        destinyMembershipId: "4611686018488107374"
                    }
                ],
                ["Guardian"]
            )
        ).toEqual(new Map([["2p7z9n1q", "4611686018488107374"]]))
    })
})
