import { PrismaLibSQL } from "@prisma/adapter-libsql"
import { PrismaClient } from "@prisma/client"
import { TRPCError } from "@trpc/server"
import { afterAll, beforeAll, beforeEach, describe, expect, test } from "bun:test"
import type { BungieClientProtocol, BungieFetchConfig } from "bungie-net-core"
import { mkdtempSync, readFileSync, readdirSync, rmSync } from "fs"
import { tmpdir } from "os"
import { join } from "path"
import { fileURLToPath } from "url"
import { type PrismaClientWithExtensions } from "~/lib/server/prisma"
import { EmblemCatalog } from "./EmblemCatalog"
import { ProfileDirectory } from "./ProfileDirectory"
import { ProfileSettings } from "./ProfileSettings"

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
        new EmblemCatalog(new BungieEntityDefinitions())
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
