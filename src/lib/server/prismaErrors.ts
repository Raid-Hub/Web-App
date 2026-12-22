import { Prisma } from "@prisma/client"

const UNIQUE_PREFIX = "UNIQUE constraint failed: "

interface DriverCause {
    originalMessage?: unknown
    message?: unknown
}

/**
 * Whether err is a unique-constraint violation on exactly one column. The native libSQL adapter
 * surfaces it as a P2002 whose details sit under meta.driverAdapterError; the web adapter has no
 * SQLite result code over HTTP, so Prisma leaves it as a bare DriverAdapterError.
 */
export function isUniqueViolation(err: unknown, table: string, column: string): boolean {
    const cause = getDriverCause(err)
    const text = cause?.originalMessage ?? cause?.message
    if (typeof text !== "string") return false

    const constraint = text.slice(text.indexOf(UNIQUE_PREFIX) + UNIQUE_PREFIX.length)
    return text.includes(UNIQUE_PREFIX) && constraint === `${table}.${column}`
}

function getDriverCause(err: unknown): DriverCause | undefined {
    if (err instanceof Prisma.PrismaClientKnownRequestError) {
        if (err.code !== "P2002") return undefined
        const driverError = err.meta?.driverAdapterError as { cause?: DriverCause } | undefined
        return driverError?.cause
    }
    if (err instanceof Error && err.name === "DriverAdapterError") {
        return err.cause as DriverCause | undefined
    }
    return undefined
}
