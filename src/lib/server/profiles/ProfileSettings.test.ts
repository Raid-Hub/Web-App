import { PrismaLibSQL } from "@prisma/adapter-libsql"
import { PrismaClient } from "@prisma/client"
import { TRPCError } from "@trpc/server"
import { afterAll, beforeAll, beforeEach, describe, expect, test } from "bun:test"
import type { BungieClientProtocol, BungieFetchConfig } from "bungie-net-core"
import { mkdtempSync, readFileSync, readdirSync, rmSync } from "fs"
import { tmpdir } from "os"
import { join } from "path"
import { fileURLToPath } from "url"
import { CUTTHROAT_SKULL_HASH } from "~/lib/manifest/elevatedDifficulties"
import { InstanceLoadouts } from "~/lib/profile/InstanceLoadouts"
import { ProfileBorders } from "~/lib/profile/ProfileBorders"
import { RaidTagOverrides } from "~/lib/profile/RaidTagOverrides"
import { RaidTags } from "~/lib/profile/RaidTags"
import { type PrismaClientWithExtensions } from "~/lib/server/prisma"
import {
    type RaidHubInstanceExtended,
    type RaidHubInstanceForPlayer
} from "~/services/raidhub/types"
import { EmblemCatalog } from "./EmblemCatalog"
import { PlayerHistoryCatalog } from "./PlayerHistoryCatalog"
import { ProfileBorderUnlocks } from "./ProfileBorderUnlocks"
import { ProfileDirectory } from "./ProfileDirectory"
import { ProfileSettings } from "./ProfileSettings"
import { RaidInstanceCatalog } from "./RaidInstanceCatalog"

const EMBLEM = 4_000_000_001
const WEAPON = 2_000_000_002
const UNKNOWN = 3_000_000_003
const BUNGIE_DOWN = 1_000_000_004

const itemTypes = new Map([
    [EMBLEM, 14],
    [WEAPON, 3]
])

/** Answers the Bungie entity-definition endpoint the way the real one does, including its success envelope with no Response for an unknown hash. */
class BungieEntityDefinitions implements BungieClientProtocol {
    fetch<T>(config: BungieFetchConfig) {
        const hash = Number(config.url.pathname.split("/").filter(Boolean).pop())
        if (hash === BUNGIE_DOWN) return Promise.reject(new Error("Bungie is down"))

        const itemType = itemTypes.get(hash)
        const body =
            itemType === undefined
                ? { ErrorCode: 1, ErrorStatus: "Success", Message: "Ok" }
                : { Response: { hash, itemType }, ErrorCode: 1, ErrorStatus: "Success" }
        return Promise.resolve(body as T)
    }
}

const GOS = 7
const TRIO = 0b10
const DUO = 0b1010
const RAIDHUB_DOWN = "9999"

const instanceFor = (
    instanceId: string,
    overrides: Partial<RaidHubInstanceExtended> = {},
    playerIds = ["100"],
    playerCompleted = true
) =>
    ({
        instanceId,
        activityId: GOS,
        versionId: 1,
        completed: true,
        flawless: false,
        fresh: false,
        playerCount: 3,
        isBlacklisted: false,
        skullHashes: [],
        dateStarted: "2024-03-01T10:00:00.000Z",
        dateCompleted: "2024-03-01T11:00:00.000Z",
        ...overrides,
        players: playerIds.map(membershipId => ({
            completed: playerCompleted,
            playerInfo: { membershipId }
        }))
    }) as unknown as RaidHubInstanceExtended

const raidHubInstances = new Map([
    ["1001", instanceFor("1001")],
    ["1002", instanceFor("1002", { dateCompleted: "2024-04-01T11:00:00.000Z" })],
    ["2001", instanceFor("2001", {}, ["300"])],
    ["3001", instanceFor("3001", { playerCount: 2 })],
    ["4001", instanceFor("4001", { isBlacklisted: true })],
    ["5001", instanceFor("5001", { activityId: 8 })],
    ["6001", instanceFor("6001", {}, ["100"], false)],
    ["7001", instanceFor("7001", { playerCount: 6 })],
    ["8001", instanceFor("8001", { activityId: 15, fresh: true, flawless: true })],
    [
        "8002",
        instanceFor("8002", {
            activityId: 15,
            fresh: true,
            flawless: true,
            skullHashes: [CUTTHROAT_SKULL_HASH]
        })
    ]
])

const clearFor = (overrides: Partial<RaidHubInstanceForPlayer>) =>
    ({
        activityId: GOS,
        versionId: 1,
        completed: true,
        flawless: false,
        fresh: false,
        playerCount: 6,
        isBlacklisted: false,
        isDayOne: false,
        isContest: false,
        skullHashes: [],
        dateStarted: "2024-03-01T10:00:00.000Z",
        dateCompleted: "2024-03-01T11:00:00.000Z",
        player: { completed: true },
        ...overrides
    }) as unknown as RaidHubInstanceForPlayer

const RON = 12
const LOWMAN_PLAYER = "100"
const SOLO_PLAYER = "400"
const LOWMAN_FLAWLESS_PLAYER = "500"
const PRIVATE_PLAYER = "300"

/** Each player's history, split over two pages so the cursor is followed. */
const histories = new Map([
    [
        LOWMAN_PLAYER,
        [
            [clearFor({ instanceId: "1", playerCount: 6 })],
            [
                clearFor({
                    instanceId: "2",
                    playerCount: 3,
                    dateCompleted: "2024-04-01T11:00:00.000Z"
                })
            ]
        ]
    ],
    ["200", [[clearFor({ instanceId: "3", playerCount: 6 })]]],
    [SOLO_PLAYER, [[clearFor({ instanceId: "4", activityId: RON, playerCount: 1 })]]],
    [
        LOWMAN_FLAWLESS_PLAYER,
        [[clearFor({ instanceId: "5", activityId: RON, playerCount: 3, flawless: true })]]
    ]
])

/** Answers the RaidHub history endpoint with its success and private-profile envelopes. */
const historyBody = (membershipId: string, cursor: string | null) => {
    if (membershipId === PRIVATE_PLAYER) {
        return {
            status: 403,
            body: {
                minted: "2024-01-01T00:00:00.000Z",
                success: false,
                code: "PlayerPrivateProfileError",
                error: { membershipId }
            }
        }
    }
    const pages = histories.get(membershipId) ?? [[]]
    const index = cursor === null ? 0 : Number(cursor)
    return {
        status: 200,
        body: {
            minted: "2024-01-01T00:00:00.000Z",
            success: true,
            response: {
                membershipId,
                nextCursor: index + 1 < pages.length ? String(index + 1) : null,
                activities: pages[index]
            }
        }
    }
}

/** Answers the RaidHub instance endpoint with its success and not-found envelopes. */
const raidHubInstanceFetch = ((input: URL) => {
    const history = /^\/player\/(\d+)\/history$/.exec(input.pathname)
    if (history) {
        const { status, body } = historyBody(history[1], input.searchParams.get("cursor"))
        return Promise.resolve(new Response(JSON.stringify(body), { status }))
    }

    if (input.pathname === "/manifest") {
        const body = {
            minted: "2024-01-01T00:00:00.000Z",
            success: true,
            response: { activityDefinitions: { [GOS]: { id: GOS }, 8: { id: 8 } } }
        }
        return Promise.resolve(new Response(JSON.stringify(body), { status: 200 }))
    }

    const instanceId = input.pathname.split("/").pop()!
    if (instanceId === RAIDHUB_DOWN) return Promise.reject(new Error("RaidHub is down"))

    const instance = raidHubInstances.get(instanceId)
    const body = instance
        ? { minted: "2024-01-01T00:00:00.000Z", success: true, response: instance }
        : {
              minted: "2024-01-01T00:00:00.000Z",
              success: false,
              code: "InstanceNotFoundError",
              error: { instanceId }
          }
    return Promise.resolve(new Response(JSON.stringify(body), { status: instance ? 200 : 404 }))
}) as unknown as typeof fetch

const migrationsDir = fileURLToPath(new URL("../../../../prisma/migrations", import.meta.url))
const dir = mkdtempSync(join(tmpdir(), "raidhub-profile-settings-"))
const owned = [{ destinyMembershipId: "100" }]

let prisma: PrismaClient
let settings: ProfileSettings
let borderUnlocks: ProfileBorderUnlocks

const storedHash = async (id: string) =>
    ProfileDirectory.parseEmblemHash(
        (await prisma.profile.findUniqueOrThrow({ where: { destinyMembershipId: id } }))
            .preferredEmblemHash
    )

beforeAll(async () => {
    process.env.RAIDHUB_API_URL = "http://raidhub.test"
    const adapter = await new PrismaLibSQL({ url: `file:${dir}/db` }).connect()
    for (const migration of readdirSync(migrationsDir)
        .filter(d => /^\d/.test(d))
        .sort()) {
        await adapter.executeScript(
            readFileSync(join(migrationsDir, migration, "migration.sql"), "utf8")
        )
    }
    await adapter.dispose()

    prisma = new PrismaClient({ adapter: new PrismaLibSQL({ url: `file:${dir}/db` }) })
    borderUnlocks = new ProfileBorderUnlocks(
        new PlayerHistoryCatalog(raidHubInstanceFetch),
        new ProfileBorders(new RaidTags([3, 4]))
    )
    settings = new ProfileSettings(
        prisma as unknown as PrismaClientWithExtensions,
        new EmblemCatalog(new BungieEntityDefinitions()),
        new RaidInstanceCatalog(raidHubInstanceFetch),
        new RaidTags([3, 4]),
        borderUnlocks
    )
})

afterAll(async () => {
    await prisma.$disconnect()
    rmSync(dir, { recursive: true, force: true })
})

beforeEach(async () => {
    await prisma.profile.deleteMany()
    await prisma.profile.createMany({
        data: ["100", "200", SOLO_PLAYER, LOWMAN_FLAWLESS_PLAYER].map(destinyMembershipId => ({
            destinyMembershipId,
            destinyMembershipType: 3,
            isPrimary: true
        }))
    })
})

const rejection = (promise: Promise<unknown>) =>
    promise.then(
        () => null,
        (e: unknown) => e
    )

describe("ProfileSettings.update emblem choice", () => {
    test("the owner's emblem is stored and a profile never written reads as null", async () => {
        await settings.update(owned, "100", { preferredEmblemHash: EMBLEM })

        expect(await storedHash("100")).toBe(EMBLEM)
        expect(await storedHash("200")).toBeNull()
    })

    test("null clears the choice so the header falls back to the equipped emblem", async () => {
        await settings.update(owned, "100", { preferredEmblemHash: EMBLEM })
        await settings.update(owned, "100", { preferredEmblemHash: null })

        expect(await storedHash("100")).toBeNull()
    })

    test("omitting the emblem leaves a stored choice alone when another setting is saved", async () => {
        await settings.update(owned, "100", { preferredEmblemHash: EMBLEM })
        await settings.update(owned, "100", { pinnedActivityId: "5" })

        expect(await storedHash("100")).toBe(EMBLEM)
    })

    test("a user cannot set the emblem on a profile they do not own", async () => {
        const err = await rejection(settings.update(owned, "200", { preferredEmblemHash: EMBLEM }))

        expect(err).toBeInstanceOf(TRPCError)
        expect((err as TRPCError).code).toBe("FORBIDDEN")
        expect(await storedHash("200")).toBeNull()
    })

    test("a hash that is not an item is rejected and nothing is stored", async () => {
        const err = await rejection(settings.update(owned, "100", { preferredEmblemHash: UNKNOWN }))

        expect((err as TRPCError).code).toBe("BAD_REQUEST")
        expect(await storedHash("100")).toBeNull()
    })

    test("a real item that is not an emblem is rejected, so a weapon hash cannot be stored", async () => {
        const err = await rejection(settings.update(owned, "100", { preferredEmblemHash: WEAPON }))

        expect((err as TRPCError).code).toBe("BAD_REQUEST")
        expect(await storedHash("100")).toBeNull()
    })

    test("a Bungie outage is reported as a server error, not as an invalid emblem", async () => {
        const err = await rejection(
            settings.update(owned, "100", { preferredEmblemHash: BUNGIE_DOWN })
        )

        expect((err as TRPCError).code).toBe("INTERNAL_SERVER_ERROR")
        expect(await storedHash("100")).toBeNull()
    })
})

const storedOverrides = async (id: string) =>
    RaidTagOverrides.parse(
        (await prisma.profile.findUniqueOrThrow({ where: { destinyMembershipId: id } }))
            .tagInstanceOverrides
    )

const choose = (instanceId: string | null, category = TRIO, raidId = GOS) =>
    settings.update(owned, "100", { tagInstanceOverride: { raidId, category, instanceId } })

describe("ProfileSettings.update tag instance choice", () => {
    test("the owner's chosen clear is stored under its raid and tag", async () => {
        await choose("1002")

        expect(await storedOverrides("100")).toEqual({ "7": { "2": "1002" } })
        expect(await storedOverrides("200")).toEqual({})
    })

    test("choosing a second tag keeps the first, so one save cannot wipe another tag's choice", async () => {
        await choose("1002")
        await choose("3001", DUO)

        expect(await storedOverrides("100")).toEqual({ "7": { "2": "1002", "10": "3001" } })
    })

    test("null clears one tag and leaves the others", async () => {
        await choose("1002")
        await choose("3001", DUO)
        await choose(null, TRIO)

        expect(await storedOverrides("100")).toEqual({ "7": { "10": "3001" } })
    })

    test("clearing the last choice resets the column so the profile reads as untouched", async () => {
        await choose("1002")
        await choose(null)

        const row = await prisma.profile.findUniqueOrThrow({
            where: { destinyMembershipId: "100" }
        })
        expect(row.tagInstanceOverrides).toBeNull()
    })

    test("saving another setting leaves tag choices alone", async () => {
        await choose("1002")
        await settings.update(owned, "100", { pinnedActivityId: "5" })

        expect(await storedOverrides("100")).toEqual({ "7": { "2": "1002" } })
    })

    test("a user cannot choose tags on a profile they do not own", async () => {
        const err = await rejection(
            settings.update(owned, "200", {
                tagInstanceOverride: { raidId: GOS, category: TRIO, instanceId: "1001" }
            })
        )

        expect((err as TRPCError).code).toBe("FORBIDDEN")
        expect(await storedOverrides("200")).toEqual({})
    })

    test.each([
        ["an instance that does not exist", "1234"],
        ["an instance the player is not in", "2001"],
        ["an instance with a different player count than the tag", "3001"],
        ["a blacklisted instance", "4001"],
        ["an instance of a different raid", "5001"],
        ["an instance the player did not complete", "6001"],
        ["a six-player clear that is not flawless", "7001"]
    ])("%s is rejected and nothing is stored", async (_, instanceId) => {
        const err = await rejection(choose(instanceId))

        expect((err as TRPCError).code).toBe("BAD_REQUEST")
        expect(await storedOverrides("100")).toEqual({})
    })

    test("a clear without Cutthroat cannot be chosen for a Cutthroat tag", async () => {
        const choice = { raidId: 15, category: 0b010111 }
        const save = (instanceId: string) =>
            settings.update(owned, "100", { tagInstanceOverride: { ...choice, instanceId } })

        const err = await rejection(save("8001"))
        await save("8002")

        expect((err as TRPCError).code).toBe("BAD_REQUEST")
        expect(await storedOverrides("100")).toEqual({ "15": { "23": "8002" } })
    })

    test("a RaidHub outage is a server error, not a claim that the instance is invalid", async () => {
        const err = await rejection(choose(RAIDHUB_DOWN))

        expect((err as TRPCError).code).toBe("INTERNAL_SERVER_ERROR")
        expect(await storedOverrides("100")).toEqual({})
    })

    test("clearing a choice needs no RaidHub call, so it still works while RaidHub is down", async () => {
        await choose("1002")
        raidHubInstances.delete("1002")
        try {
            await choose(null)
        } finally {
            raidHubInstances.set("1002", instanceFor("1002"))
        }

        expect(await storedOverrides("100")).toEqual({})
    })

    test("a stored value that is not valid JSON reads as no choices on the public profile", async () => {
        await prisma.profile.update({
            where: { destinyMembershipId: "100" },
            data: { tagInstanceOverrides: "{not json" }
        })

        const profile = await new ProfileDirectory(
            prisma as unknown as PrismaClientWithExtensions,
            borderUnlocks
        ).findUnique({ destinyMembershipId: "100" })

        expect(profile?.tagInstanceOverrides).toEqual({})
    })
})

const storedLoadouts = async (id: string) =>
    InstanceLoadouts.parse(
        (await prisma.profile.findUniqueOrThrow({ where: { destinyMembershipId: id } })).tagLoadouts
    )

const DIM_LINK = "https://dim.gg/4j5nz4q/Heart-of-Inmost-Light"

const attach = (
    instanceId: string,
    url: string,
    note?: string,
    profileId = "100",
    ownedProfiles = owned
) =>
    settings.update(ownedProfiles, profileId, {
        instanceLoadout: { instanceId, loadout: { url, note } }
    })

const detach = (instanceId: string) =>
    settings.update(owned, "100", { instanceLoadout: { instanceId, loadout: null } })

const profileOf = async (id: string) =>
    new ProfileDirectory(prisma as unknown as PrismaClientWithExtensions, borderUnlocks).findUnique(
        { destinyMembershipId: id }
    )

describe("ProfileSettings.update instance loadout", () => {
    test("the owner's DIM link and note are stored under the instance", async () => {
        await attach("1001", DIM_LINK, "  Trio Garden build  ")

        expect(await storedLoadouts("100")).toEqual({
            "1001": { url: DIM_LINK, note: "Trio Garden build" }
        })
        expect(await storedLoadouts("200")).toEqual({})
    })

    test("the stored URL is the normalized one, so a fragment or tracking query never reaches a public page", async () => {
        await attach("1001", "https://dim.gg/4j5nz4q/?utm_source=x#frag")

        expect(await storedLoadouts("100")).toEqual({
            "1001": { url: "https://dim.gg/4j5nz4q" }
        })
    })

    test("a run is not tied to a tag, so a blacklisted run the player was in still takes a loadout", async () => {
        await attach("4001", DIM_LINK)

        expect(Object.keys(await storedLoadouts("100"))).toEqual(["4001"])
    })

    test("a second instance keeps the first loadout and the tag instance choice", async () => {
        await choose("1002")
        await attach("1001", DIM_LINK)
        await attach("1002", "https://dim.gg/zzzzzzz")

        expect(Object.keys(await storedLoadouts("100"))).toEqual(["1001", "1002"])
        expect(await storedOverrides("100")).toEqual({ "7": { "2": "1002" } })
    })

    test("saving a new link for the same instance replaces it", async () => {
        await attach("1001", DIM_LINK, "old")
        await attach("1001", "https://dim.gg/zzzzzzz")

        expect(await storedLoadouts("100")).toEqual({ "1001": { url: "https://dim.gg/zzzzzzz" } })
    })

    test("saving another setting leaves loadouts alone", async () => {
        await attach("1001", DIM_LINK)
        await settings.update(owned, "100", { pinnedActivityId: "5" })

        expect(Object.keys(await storedLoadouts("100"))).toEqual(["1001"])
    })

    test("null clears the loadout and the column goes back to null", async () => {
        await attach("1001", DIM_LINK)
        await detach("1001")

        const row = await prisma.profile.findUniqueOrThrow({
            where: { destinyMembershipId: "100" }
        })
        expect(row.tagLoadouts).toBeNull()
    })

    test("clearing needs no RaidHub call, so it still works while RaidHub is down", async () => {
        await attach("1001", DIM_LINK)
        const down = new ProfileSettings(
            prisma as unknown as PrismaClientWithExtensions,
            new EmblemCatalog(new BungieEntityDefinitions()),
            new RaidInstanceCatalog(() => Promise.reject(new Error("down"))),
            new RaidTags([3, 4]),
            borderUnlocks
        )

        const err = await rejection(
            down.update(owned, "100", { instanceLoadout: { instanceId: "1001", loadout: null } })
        )

        expect(err).toBeNull()
        expect(await storedLoadouts("100")).toEqual({})
    })

    test("a user cannot attach a loadout to a profile they do not own", async () => {
        const err = await rejection(attach("1001", DIM_LINK, undefined, "200"))

        expect((err as TRPCError).code).toBe("FORBIDDEN")
        expect(await storedLoadouts("200")).toEqual({})
    })

    test("a signed-out caller with no profiles cannot attach a loadout", async () => {
        const err = await rejection(attach("1001", DIM_LINK, undefined, "100", []))

        expect((err as TRPCError).code).toBe("FORBIDDEN")
        expect(await storedLoadouts("100")).toEqual({})
    })

    test.each([
        ["an instance that does not exist", "1234"],
        ["an instance the player was not in", "2001"]
    ])(
        "%s is rejected, so a loadout cannot be put on someone else's run",
        async (_, instanceId) => {
            const err = await rejection(attach(instanceId, DIM_LINK))

            expect((err as TRPCError).code).toBe("BAD_REQUEST")
            expect(await storedLoadouts("100")).toEqual({})
        }
    )

    test("a RaidHub outage is a server error, not a claim that the player was not there", async () => {
        const err = await rejection(attach(RAIDHUB_DOWN, DIM_LINK))

        expect((err as TRPCError).code).toBe("INTERNAL_SERVER_ERROR")
        expect(await storedLoadouts("100")).toEqual({})
    })

    test.each([
        ["a javascript: URL", "javascript:alert(1)"],
        ["a data: URL", "data:text/html,<script>alert(1)</script>"],
        ["userinfo that spells the DIM host", "https://dim.gg@evil.com/4j5nz4q"],
        ["a lookalike host", "https://dim.gg.evil.com/4j5nz4q"],
        ["a lookalike suffix", "https://evildim.gg/4j5nz4q"],
        ["a DIM subdomain", "https://beta.destinyitemmanager.com/loadouts?loadout=%7B%7D"],
        ["plain http", "http://dim.gg/4j5nz4q"],
        ["a non-DIM site", "https://example.com/4j5nz4q"],
        ["an explicit port", "https://dim.gg:8443/4j5nz4q"],
        ["a DIM page that is not a loadout", "https://app.destinyitemmanager.com/settings"],
        ["a value over the length cap", `https://dim.gg/4j5nz4q/${"a".repeat(5000)}`]
    ])("%s is rejected and nothing is stored", async (_, url) => {
        const err = await rejection(attach("1001", url))

        expect((err as TRPCError).code).toBe("BAD_REQUEST")
        expect(await storedLoadouts("100")).toEqual({})
    })

    test.each([
        ["a note over the cap", "x".repeat(141)],
        ["a note with a newline", "line one\nline two"],
        ["a note with a right-to-left override", "safe\u202Etxt.exe"]
    ])("%s is rejected and nothing is stored", async (_, note) => {
        const err = await rejection(attach("1001", DIM_LINK, note))

        expect((err as TRPCError).code).toBe("BAD_REQUEST")
        expect(await storedLoadouts("100")).toEqual({})
    })

    describe("per-profile cap", () => {
        const fill = (count: number) =>
            Object.fromEntries(
                Array.from({ length: count }, (_, i) => [String(9000 + i), { url: DIM_LINK }])
            )

        test("a profile at the cap refuses a new instance and keeps what it had", async () => {
            const full = fill(InstanceLoadouts.MAX_PER_PROFILE)
            await prisma.profile.update({
                where: { destinyMembershipId: "100" },
                data: { tagLoadouts: JSON.stringify(full) }
            })

            const err = await rejection(attach("1001", DIM_LINK))

            expect((err as TRPCError).code).toBe("BAD_REQUEST")
            expect(await storedLoadouts("100")).toEqual(full)
        })

        test("a profile at the cap can still edit or remove a loadout it already has", async () => {
            await prisma.profile.update({
                where: { destinyMembershipId: "100" },
                data: {
                    tagLoadouts: JSON.stringify({
                        ...fill(InstanceLoadouts.MAX_PER_PROFILE - 1),
                        "1001": { url: DIM_LINK }
                    })
                }
            })

            await attach("1001", "https://dim.gg/zzzzzzz")
            await detach("1001")

            expect(Object.keys(await storedLoadouts("100"))).toHaveLength(
                InstanceLoadouts.MAX_PER_PROFILE - 1
            )
        })
    })

    test("a stored value with a javascript: link never reaches the public profile, while a good neighbor does", async () => {
        await prisma.profile.update({
            where: { destinyMembershipId: "100" },
            data: {
                tagLoadouts: JSON.stringify({
                    "1001": { url: "javascript:alert(1)" },
                    "1002": { url: DIM_LINK }
                })
            }
        })

        expect((await profileOf("100"))?.instanceLoadouts).toEqual({ "1002": { url: DIM_LINK } })
    })

    test("entries stored in the earlier raid and tag shape are dropped on the public profile", async () => {
        await prisma.profile.update({
            where: { destinyMembershipId: "100" },
            data: { tagLoadouts: JSON.stringify({ "7": { "2": { url: DIM_LINK } } }) }
        })

        expect((await profileOf("100"))?.instanceLoadouts).toEqual({})
    })

    test("the unparsed column never reaches the public profile", async () => {
        await prisma.profile.update({
            where: { destinyMembershipId: "100" },
            data: { tagLoadouts: JSON.stringify({ "1001": { url: "javascript:alert(1)" } }) }
        })

        expect(await profileOf("100")).not.toHaveProperty("tagLoadouts")
    })

    test("a stored value that is not valid JSON reads as no loadouts on the public profile", async () => {
        await prisma.profile.update({
            where: { destinyMembershipId: "100" },
            data: { tagLoadouts: "{not json" }
        })

        expect((await profileOf("100"))?.instanceLoadouts).toEqual({})
    })
})

describe("ProfileDirectory border lookup", () => {
    const failing = { forPlayer: () => Promise.reject(new Error("RaidHub is down")) }

    test("a failed history read leaves the stored row intact, so caching it cannot hide the border", async () => {
        await settings.update(owned, "100", { profileBorder: "lowman" })
        const db = prisma as unknown as PrismaClientWithExtensions

        const stored = await new ProfileDirectory(db, failing).findStored({
            destinyMembershipId: "100"
        })
        const during = await new ProfileDirectory(db, failing).withEarnedBorder(stored!)
        const after = await new ProfileDirectory(db, borderUnlocks).withEarnedBorder(stored!)

        expect(during.profileBorder).toBeNull()
        expect(after.profileBorder).toBe("lowman")
    })
})

describe("ProfileSettings.update profile border", () => {
    const storedBorder = async (id: string) =>
        (await prisma.profile.findUniqueOrThrow({ where: { destinyMembershipId: id } }))
            .profileBorder
    const publicBorder = async (id: string) =>
        (
            await new ProfileDirectory(
                prisma as unknown as PrismaClientWithExtensions,
                borderUnlocks
            ).findUnique({ destinyMembershipId: id })
        )?.profileBorder

    test("a border the owner's clears earn is stored and shows on the public profile", async () => {
        await settings.update(owned, "100", { profileBorder: "lowman" })

        expect(await storedBorder("100")).toBe("lowman")
        expect(await publicBorder("100")).toBe("lowman")
    })

    test("a border found on a later history page still counts as unlocked", async () => {
        expect(await settings.unlockedBorders(owned, "100")).toEqual(["lowman"])
    })

    test("a border the player has not unlocked is refused and nothing is stored", async () => {
        const err = await rejection(settings.update(owned, "100", { profileBorder: "solo" }))

        expect((err as TRPCError).code).toBe("BAD_REQUEST")
        expect(await storedBorder("100")).toBeNull()
    })

    test("an id outside the catalog is refused at the server even if the client skipped validation", async () => {
        const err = await rejection(
            settings.update(owned, "100", { profileBorder: "gold" as never })
        )

        expect((err as TRPCError).code).toBe("BAD_REQUEST")
        expect(await storedBorder("100")).toBeNull()
    })

    test("a user cannot set a border on a profile they do not own, even one that has the unlock", async () => {
        const err = await rejection(settings.update(owned, "200", { profileBorder: "lowman" }))

        expect((err as TRPCError).code).toBe("FORBIDDEN")
        expect(await storedBorder("200")).toBeNull()
    })

    test("a signed-out caller has no owned profiles and cannot set a border", async () => {
        const err = await rejection(settings.update([], "100", { profileBorder: "lowman" }))

        expect((err as TRPCError).code).toBe("FORBIDDEN")
    })

    test("a user cannot read which borders another player has unlocked through the owner's query", async () => {
        const err = await rejection(settings.unlockedBorders(owned, "200"))

        expect((err as TRPCError).code).toBe("FORBIDDEN")
    })

    test("null clears the border", async () => {
        await settings.update(owned, "100", { profileBorder: "lowman" })
        await settings.update(owned, "100", { profileBorder: null })

        expect(await storedBorder("100")).toBeNull()
    })

    test("saving another setting leaves a stored border alone", async () => {
        await settings.update(owned, "100", { profileBorder: "lowman" })
        await settings.update(owned, "100", { pinnedActivityId: "5" })

        expect(await storedBorder("100")).toBe("lowman")
    })

    test("a profile that never chose a border reads as none", async () => {
        expect(await publicBorder("200")).toBeNull()
    })

    test("a stored id that was retired from the catalog reads as no border instead of an error", async () => {
        await prisma.profile.update({
            where: { destinyMembershipId: "100" },
            data: { profileBorder: "gold" }
        })

        expect(await publicBorder("100")).toBeNull()
    })

    test("a stored border the player no longer earns reads as no border on the public profile", async () => {
        await prisma.profile.update({
            where: { destinyMembershipId: "200" },
            data: { profileBorder: "lowman" }
        })

        expect(await publicBorder("200")).toBeNull()
    })

    test("a player with a solo clear can pick Solo, and a player without one is refused", async () => {
        await settings.update([{ destinyMembershipId: SOLO_PLAYER }], SOLO_PLAYER, {
            profileBorder: "solo"
        })
        const err = await rejection(settings.update(owned, "100", { profileBorder: "solo" }))

        expect(await storedBorder(SOLO_PLAYER)).toBe("solo")
        expect((err as TRPCError).code).toBe("BAD_REQUEST")
        expect(await storedBorder("100")).toBeNull()
    })

    test("a player with a flawless trio can pick Lowman Flawless, and a lowman who was not flawless is refused", async () => {
        const flawless = [{ destinyMembershipId: LOWMAN_FLAWLESS_PLAYER }]
        await settings.update(flawless, LOWMAN_FLAWLESS_PLAYER, {
            profileBorder: "lowman-flawless"
        })
        const err = await rejection(
            settings.update(owned, "100", { profileBorder: "lowman-flawless" })
        )

        expect(await storedBorder(LOWMAN_FLAWLESS_PLAYER)).toBe("lowman-flawless")
        expect((err as TRPCError).code).toBe("BAD_REQUEST")
        expect(await storedBorder("100")).toBeNull()
    })

    test("a solo clear alone does not unlock Lowman Flawless", async () => {
        const err = await rejection(
            settings.update([{ destinyMembershipId: SOLO_PLAYER }], SOLO_PLAYER, {
                profileBorder: "lowman-flawless"
            })
        )

        expect((err as TRPCError).code).toBe("BAD_REQUEST")
    })

    test("a history RaidHub will not return for a private profile hides the border instead of failing the page", async () => {
        await settings.update(owned, "100", { profileBorder: "lowman" })
        await prisma.profile.update({
            where: { destinyMembershipId: "100" },
            data: { destinyMembershipId: PRIVATE_PLAYER }
        })

        expect(await publicBorder(PRIVATE_PLAYER)).toBeNull()
    })

    test("a RaidHub outage while saving refuses the border instead of storing an unchecked one", async () => {
        const down = new ProfileBorderUnlocks(
            new PlayerHistoryCatalog(() => Promise.reject(new Error("down"))),
            new ProfileBorders(new RaidTags([3, 4]))
        )
        const err = await rejection(
            new ProfileSettings(
                prisma as unknown as PrismaClientWithExtensions,
                new EmblemCatalog(new BungieEntityDefinitions()),
                new RaidInstanceCatalog(raidHubInstanceFetch),
                new RaidTags([3, 4]),
                down
            ).update(owned, "100", { profileBorder: "lowman" })
        )

        expect((err as TRPCError).code).toBe("INTERNAL_SERVER_ERROR")
        expect(await storedBorder("100")).toBeNull()
    })
})
