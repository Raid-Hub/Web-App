import { PrismaLibSQL } from "@prisma/adapter-libsql"
import { PrismaClient } from "@prisma/client"
import { TRPCError } from "@trpc/server"
import { afterAll, beforeAll, beforeEach, describe, expect, test } from "bun:test"
import type { BungieClientProtocol, BungieFetchConfig } from "bungie-net-core"
import { mkdtempSync, readFileSync, readdirSync, rmSync } from "fs"
import { tmpdir } from "os"
import { join } from "path"
import { fileURLToPath } from "url"
import { RaidTagOverrides } from "~/lib/profile/RaidTagOverrides"
import { RaidTags } from "~/lib/profile/RaidTags"
import { type PrismaClientWithExtensions } from "~/lib/server/prisma"
import { type RaidHubInstanceExtended } from "~/services/raidhub/types"
import { EmblemCatalog } from "./EmblemCatalog"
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
    ["7001", instanceFor("7001", { playerCount: 6 })]
])

/** Answers the RaidHub instance endpoint with its success and not-found envelopes. */
const raidHubInstanceFetch = ((input: URL) => {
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
    settings = new ProfileSettings(
        prisma as unknown as PrismaClientWithExtensions,
        new EmblemCatalog(new BungieEntityDefinitions()),
        new RaidInstanceCatalog(raidHubInstanceFetch),
        new RaidTags([3, 4])
    )
})

afterAll(async () => {
    await prisma.$disconnect()
    rmSync(dir, { recursive: true, force: true })
})

beforeEach(async () => {
    await prisma.profile.deleteMany()
    for (const id of ["100", "200"]) {
        await prisma.profile.create({
            data: { destinyMembershipId: id, destinyMembershipType: 3, isPrimary: true }
        })
    }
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
            prisma as unknown as PrismaClientWithExtensions
        ).findUnique({ destinyMembershipId: "100" })

        expect(profile?.tagInstanceOverrides).toEqual({})
    })
})
