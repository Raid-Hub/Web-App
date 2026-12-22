import "server-only"

import { PrismaLibSQL } from "@prisma/adapter-libsql/web"
import { PrismaClient } from "@prisma/client"
import { saferFetch } from "./saferFetch"

// The web adapter cannot open file: URLs, so the native adapter is loaded only for APP_ENV=local;
// APP_ENV is inlined at build time, which drops this import from non-local builds.
const LocalPrismaLibSQL =
    process.env.APP_ENV === "local"
        ? (await import("@prisma/adapter-libsql")).PrismaLibSQL
        : (undefined as never)

export type PrismaClientWithExtensions = ReturnType<typeof createPrismaWithExtension>

interface GlobalThisWithPrisma {
    prisma?: PrismaClientWithExtensions
}
const globalForPrisma = globalThis as unknown as GlobalThisWithPrisma

const createPrismaWithExtension = () => {
    const adapter =
        process.env.APP_ENV === "local"
            ? new LocalPrismaLibSQL({ url: "file:./prisma/raidhub-sqlite.db" })
            : new PrismaLibSQL({
                  url: process.env.TURSO_DATABASE_URL!,
                  authToken: process.env.TURSO_AUTH_TOKEN,
                  fetch: async (request: Request) => {
                      return await saferFetch(request, {
                          cache: "no-store"
                      })
                  }
              })

    return new PrismaClient({
        log: process.env.APP_ENV === "local" ? ["query", "error", "warn"] : ["error"],
        adapter
    }).$extends({
        name: "roleEnum",
        result: {
            user: {
                role: {
                    needs: {
                        role_: true
                    },
                    compute: data => data.role_ as "USER" | "ADMIN"
                }
            }
        }
    })
}

export const prisma = globalForPrisma.prisma ?? createPrismaWithExtension()

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma
