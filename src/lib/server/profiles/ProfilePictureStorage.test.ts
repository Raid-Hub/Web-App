import { S3Client } from "@aws-sdk/client-s3"
import { describe, expect, test } from "bun:test"
import { ProfilePictureStorage } from "./ProfilePictureStorage"

// Presigning is computed locally, so no request leaves the process.
const storage = new ProfilePictureStorage(
    new S3Client({
        region: "us-east-1",
        credentials: { accessKeyId: "test", secretAccessKey: "test" }
    }),
    "pictures"
)

describe("ProfilePictureStorage", () => {
    test("the upload policy pins the content type, so the object cannot be stored as HTML", async () => {
        const { fields } = await storage.presignUpload("123", "image/png")

        expect(fields["Content-Type"]).toBe("image/png")
        const policy = JSON.parse(Buffer.from(fields.Policy, "base64").toString()) as {
            conditions: unknown[]
        }
        expect(policy.conditions).toContainEqual(["eq", "$Content-Type", "image/png"])
    })

    test("accepts the URL the client builds from a presigned upload, so saving still works", async () => {
        const { url, fields } = await storage.presignUpload("123", "image/webp")

        expect(await storage.isUploadOf("123", url + fields.key)).toBe(true)
    })

    test.each([
        "https://example.com/tracker.png",
        "https://pictures.s3.us-east-1.amazonaws.com/profile/456/1b4e28ba-2fa1-41d2-883f-0016d3cca427.png",
        "https://pictures.s3.us-east-1.amazonaws.com/profile/123/../456/a.png",
        "https://pictures.s3.us-east-1.amazonaws.com/profile/123/1b4e28ba-2fa1-41d2-883f-0016d3cca427.svg",
        "https://pictures.s3.us-east-1.amazonaws.com.example.com/profile/123/1b4e28ba-2fa1-41d2-883f-0016d3cca427.png"
    ])("rejects %p, which is not this user's own upload", async url => {
        expect(await storage.isUploadOf("123", url)).toBe(false)
    })
})
