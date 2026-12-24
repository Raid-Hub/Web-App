import { S3Client } from "@aws-sdk/client-s3"
import { describe, expect, test } from "bun:test"
import { ProfilePictureBackfill } from "./ProfilePictureBackfill"

const backfill = new ProfilePictureBackfill({
    fetch: () => Promise.resolve(new Response("<svg onload=alert(1)>")),
    s3: new S3Client({ region: "auto" }),
    bucket: "pictures",
    publicUrl: "https://cdn.example.com",
    sourceHostSuffix: ".amazonaws.com",
    records: { replace: () => Promise.resolve(true) },
    journal: () => Promise.resolve()
})

describe("ProfilePictureBackfill", () => {
    test("keeps the object key, so the new URL names the same picture", () => {
        expect(backfill.keyOf("https://b.s3.us-east-1.amazonaws.com/profile/1/a.png")).toBe(
            "profile/1/a.png"
        )
        expect(backfill.keyOf("https://s3.us-east-1.amazonaws.com/b/profile/1/a.png")).toBe(
            "profile/1/a.png"
        )
    })

    test.each([
        "https://cdn.example.com/profile/1/a.png",
        "https://amazonaws.com.evil.com/profile/1/a.png",
        "https://example.com/avatar.png"
    ])("leaves %p alone, so a re-run or a foreign URL is never rewritten", url => {
        expect(backfill.keyOf(url)).toBeNull()
    })

    test("does not copy a script file onto the site's own CDN", async () => {
        const outcome = await backfill.run(
            { userId: "1", url: "https://b.s3.us-east-1.amazonaws.com/profile/1/a.svg" },
            false
        )

        expect(outcome.status).toBe("skipped")
    })
})
