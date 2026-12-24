import { HeadObjectCommand, PutObjectCommand, type S3Client } from "@aws-sdk/client-s3"
import { type ProfilePictureType } from "~/lib/profile/ProfilePictureTypes"

export type StoredPicture = { userId: string; url: string }
export type PictureMove = { userId: string; from: string; to: string }
export type BackfillOutcome =
    | { status: "moved" | "planned"; move: PictureMove }
    | { status: "skipped"; picture: StoredPicture; reason: string }

export interface PictureRecords {
    /** Replaces the stored URL only if it still equals the one that was copied. */
    replace(move: PictureMove): Promise<boolean>
}

export class ProfilePictureBackfill {
    constructor(
        private readonly deps: {
            fetch: (url: string) => Promise<Response>
            s3: S3Client
            bucket: string
            publicUrl: string
            sourceHostSuffix: string
            records: PictureRecords
            /** Called before the stored URL changes, so a rollback never lacks an entry. */
            journal: (move: PictureMove) => Promise<void>
        }
    ) {}

    static sniff(bytes: Uint8Array): ProfilePictureType | null {
        const head = Array.from(bytes.subarray(0, 12), b => String.fromCharCode(b)).join("")
        if (head.startsWith("\x89PNG\r\n\x1a\n")) return "image/png"
        if (head.startsWith("\xff\xd8\xff")) return "image/jpeg"
        if (head.startsWith("GIF87a") || head.startsWith("GIF89a")) return "image/gif"
        if (head.startsWith("RIFF") && head.slice(8) === "WEBP") return "image/webp"
        return null
    }

    /** The object key of a stored URL that still points at the old bucket, else null. */
    keyOf(url: string) {
        if (!URL.canParse(url)) return null
        const parsed = new URL(url)
        if (!parsed.host.endsWith(this.deps.sourceHostSuffix)) return null
        const start = parsed.pathname.indexOf("/profile/")
        return start < 0 ? null : decodeURIComponent(parsed.pathname.slice(start + 1))
    }

    async run(picture: StoredPicture, apply: boolean): Promise<BackfillOutcome> {
        const skip = (reason: string) => ({ status: "skipped" as const, picture, reason })

        const key = this.keyOf(picture.url)
        if (!key) return skip("not a picture in the old bucket")

        const source = await this.deps.fetch(picture.url)
        if (!source.ok) return skip(`source returned ${source.status}`)
        const bytes = new Uint8Array(await source.arrayBuffer())
        // The stored content type is not trusted: the old uploads never set one.
        const type = ProfilePictureBackfill.sniff(bytes)
        if (!type) return skip("not a PNG, JPEG, GIF or WebP image")

        const move = {
            userId: picture.userId,
            from: picture.url,
            to: `${this.deps.publicUrl}/${key.split("/").map(encodeURIComponent).join("/")}`
        }
        if (!apply) return { status: "planned", move }

        const object = { Bucket: this.deps.bucket, Key: key }
        await this.deps.s3.send(new PutObjectCommand({ ...object, Body: bytes, ContentType: type }))
        const stored = await this.deps.s3.send(new HeadObjectCommand(object))
        if (stored.ContentLength !== bytes.length || stored.ContentType !== type) {
            return skip("the copy does not match the source")
        }
        const served = await this.deps.fetch(move.to)
        if (!served.ok) return skip(`the new URL returned ${served.status}`)

        await this.deps.journal(move)
        if (!(await this.deps.records.replace(move)))
            return skip("the stored URL changed meanwhile")
        return { status: "moved", move }
    }
}
