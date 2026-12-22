import { PrismaLibSQL as NativeLibSQL } from "@prisma/adapter-libsql"
import { Prisma, PrismaClient } from "@prisma/client"
import { afterAll, beforeAll, describe, expect, test } from "bun:test"
import { mkdtempSync, readFileSync, readdirSync, rmSync } from "fs"
import { tmpdir } from "os"
import { join } from "path"
import { fileURLToPath } from "url"
import { PrismaLibSQL as WebLibSQL } from "../../../node_modules/@prisma/adapter-libsql/dist/index-web.mjs"
import { isUniqueViolation } from "./prismaErrors"

const migrationsDir = fileURLToPath(new URL("../../../prisma/migrations", import.meta.url))

type Factory = NativeLibSQL | WebLibSQL

async function applyMigrations(factory: Factory) {
    const adapter = await factory.connect()
    const existing = await adapter.queryRaw({
        sql: "SELECT name FROM sqlite_master WHERE name = 'destiny_profile'",
        args: [],
        argTypes: []
    })
    if (existing.rows.length === 0) {
        for (const dir of readdirSync(migrationsDir)
            .filter(d => /^\d/.test(d))
            .sort()) {
            await adapter.executeScript(
                readFileSync(join(migrationsDir, dir, "migration.sql"), "utf8")
            )
        }
    }
    await adapter.dispose()
}

const fileDir = mkdtempSync(join(tmpdir(), "raidhub-prisma-errors-"))
afterAll(() => rmSync(fileDir, { recursive: true, force: true }))

// The HTTP target needs a real libsql-server with an empty database:
// LIBSQL_TEST_URL=http://127.0.0.1:8080 bun test src/lib/server/prismaErrors.test.ts
const httpUrl = process.env.LIBSQL_TEST_URL

const targets = [
    {
        name: "native adapter on a SQLite file",
        enabled: true,
        createFactory: () => new NativeLibSQL({ url: `file:${fileDir}/db` })
    },
    {
        name: "web adapter over HTTP",
        enabled: !!httpUrl,
        createFactory: () => new WebLibSQL({ url: httpUrl! })
    }
]

for (const { name, enabled, createFactory } of targets) {
    describe.skipIf(!enabled)(`${name}: errors thrown by the real client`, () => {
        let prisma: PrismaClient

        beforeAll(async () => {
            await applyMigrations(createFactory())
            prisma = new PrismaClient({ adapter: createFactory() })
            await prisma.profile.deleteMany()
            await prisma.profile.create({
                data: {
                    destinyMembershipId: "1",
                    destinyMembershipType: 3,
                    vanity: "taken",
                    isPrimary: false
                }
            })
        })

        afterAll(async () => {
            await prisma.profile.deleteMany()
            await prisma.$disconnect()
        })

        test("a duplicate vanity is recognised, so createVanity answers Vanity already exists instead of a 500", async () => {
            const err = await prisma.profile
                .create({
                    data: {
                        destinyMembershipId: "2",
                        destinyMembershipType: 3,
                        vanity: "taken",
                        isPrimary: false
                    }
                })
                .catch((e: unknown) => e)

            expect(isUniqueViolation(err, "destiny_profile", "vanity")).toBe(true)
        })

        test("a duplicate membership id is not reported as a taken vanity", async () => {
            const err = await prisma.profile
                .create({
                    data: {
                        destinyMembershipId: "1",
                        destinyMembershipType: 3,
                        vanity: "free",
                        isPrimary: false
                    }
                })
                .catch((e: unknown) => e)

            expect(err).toBeInstanceOf(Error)
            expect(isUniqueViolation(err, "destiny_profile", "vanity")).toBe(false)
        })

        test("a missing record still throws the Prisma P2025 that removeVanity and removeProvider branch on", async () => {
            const err = await prisma.profile
                .findUniqueOrThrow({ where: { vanity: "missing" } })
                .catch((e: unknown) => e)

            expect(err).toBeInstanceOf(Prisma.PrismaClientKnownRequestError)
            expect((err as Prisma.PrismaClientKnownRequestError).code).toBe("P2025")
        })
    })
}
