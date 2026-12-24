import { S3Client } from "@aws-sdk/client-s3"
import { describe, expect, test } from "bun:test"
import { ProfilePictureStorage } from "./ProfilePictureStorage"

// Presigning is computed locally, so no request leaves the process.
const storage = new ProfilePictureStorage(
    new S3Client({
        region: "auto",
        endpoint: "https://account.r2.cloudflarestorage.com",
        forcePathStyle: true,
        credentials: { accessKeyId: "test", secretAccessKey: "test" }
    }),
    "pictures",
    "https://cdn.example.com"
)

describe("ProfilePictureStorage", () => {
    test("the upload URL signs type and length, so neither can be swapped", async () => {
        const { uploadUrl } = await storage.presignUpload("123", "image/png", 1000)

        expect(new URL(uploadUrl).searchParams.get("X-Amz-SignedHeaders")).toBe(
            "content-length;content-type;host"
        )
    })

    test("refuses to sign an upload over the size limit", async () => {
        const error = await storage
            .presignUpload("123", "image/png", 256_001)
            .catch((e: unknown) => e)

        expect(error).toBeInstanceOf(RangeError)
    })

    test("accepts the URL it hands the client, so saving still works", async () => {
        const { publicUrl } = await storage.presignUpload("123", "image/webp", 10)

        expect(storage.isUploadOf("123", publicUrl)).toBe(true)
    })

    test.each([
        "https://example.com/tracker.png",
        "https://cdn.example.com/profile/456/1b4e28ba-2fa1-41d2-883f-0016d3cca427.png",
        "https://cdn.example.com/profile/123/../456/a.png",
        "https://cdn.example.com/profile/123/1b4e28ba-2fa1-41d2-883f-0016d3cca427.svg",
        "https://cdn.example.com.evil.com/profile/123/1b4e28ba-2fa1-41d2-883f-0016d3cca427.png"
    ])("rejects %p, which is not this user's own upload", url => {
        expect(storage.isUploadOf("123", url)).toBe(false)
    })
})
