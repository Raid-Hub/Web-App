/**
 * Moves stored profile pictures from the old bucket to R2 and rewrites their URLs. Deletes nothing.
 *
 *   bun scripts/backfill-profile-pictures.ts                        dry run
 *   bun scripts/backfill-profile-pictures.ts --apply --map out.jsonl
 *   bun scripts/backfill-profile-pictures.ts --rollback out.jsonl
 *
 * Needs TURSO_DATABASE_URL (TURSO_AUTH_TOKEN for Turso) and, to apply, the R2_* variables.
 */
import { S3Client } from "@aws-sdk/client-s3"
import { createClient } from "@libsql/client"
import { appendFile, readFile } from "node:fs/promises"
import {
    ProfilePictureBackfill,
    type PictureMove
} from "../src/lib/server/profiles/ProfilePictureBackfill"

const args = process.argv.slice(2)
const option = (name: string) => {
    const i = args.indexOf(name)
    return i < 0 ? undefined : args[i + 1]
}
const required = (name: string) => {
    const value = process.env[name]
    if (!value) throw new Error(`${name} is required`)
    return value
}

const db = createClient({
    url: required("TURSO_DATABASE_URL"),
    authToken: process.env.TURSO_AUTH_TOKEN
})
const replace = async ({ userId, from, to }: PictureMove) => {
    const result = await db.execute({
        sql: "UPDATE bungie_user SET image = ? WHERE bungie_membership_id = ? AND image = ?",
        args: [to, userId, from]
    })
    return result.rowsAffected === 1
}

const rollback = option("--rollback")
if (rollback) {
    const lines = (await readFile(rollback, "utf8")).split("\n").filter(Boolean)
    let restored = 0
    for (const line of lines) {
        const { userId, from, to } = JSON.parse(line) as PictureMove
        if (await replace({ userId, from: to, to: from })) restored++
    }
    console.log(`restored ${restored} of ${lines.length}`)
    process.exit(0)
}

const apply = args.includes("--apply")
const map = option("--map")
if (apply && !map) throw new Error("--apply needs --map <file> for rollback")
const sourceHostSuffix = option("--source-host") ?? ".amazonaws.com"

const backfill = new ProfilePictureBackfill({
    fetch: url => fetch(url),
    s3: new S3Client({
        region: "auto",
        endpoint: apply ? required("R2_ENDPOINT") : process.env.R2_ENDPOINT,
        forcePathStyle: true,
        credentials: {
            accessKeyId: apply ? required("R2_ACCESS_KEY_ID") : "dry-run",
            secretAccessKey: apply ? required("R2_SECRET_ACCESS_KEY") : "dry-run"
        }
    }),
    bucket: apply ? required("R2_BUCKET") : "dry-run",
    publicUrl: process.env.R2_PUBLIC_URL ?? "https://cdn.raidhub.io",
    sourceHostSuffix,
    records: { replace },
    journal: move => appendFile(map!, JSON.stringify(move) + "\n")
})

const { rows } = await db.execute(
    "SELECT bungie_membership_id AS userId, image AS url FROM bungie_user WHERE image IS NOT NULL"
)
const counts = { moved: 0, planned: 0, skipped: 0 }
for (const row of rows) {
    const picture = { userId: String(row.userId), url: String(row.url) }
    if (!backfill.keyOf(picture.url)) continue
    const outcome = await backfill.run(picture, apply).catch((error: unknown) => ({
        status: "skipped" as const,
        picture,
        reason: error instanceof Error ? error.message : String(error)
    }))
    counts[outcome.status]++
    if (outcome.status === "skipped") {
        console.log(`skipped ${picture.url}: ${outcome.reason}`)
    }
}
const others = rows.filter(row => !backfill.keyOf(String(row.url))).length
console.log(`${apply ? "applied" : "dry run"}:`, counts, `left alone: ${others}`)
