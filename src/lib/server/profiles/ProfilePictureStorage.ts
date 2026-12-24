import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3"
import { getSignedUrl } from "@aws-sdk/s3-request-presigner"
import { v4 } from "uuid"
import {
    PROFILE_PICTURE_MAX_BYTES,
    type ProfilePictureType
} from "~/lib/profile/ProfilePictureTypes"

const UPLOAD_NAME = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}\.(png|jpeg|gif|webp)$/

export class ProfilePictureStorage {
    constructor(
        private readonly s3: S3Client,
        private readonly bucket: string,
        private readonly publicUrl: string
    ) {}

    static fromEnv() {
        return new ProfilePictureStorage(
            new S3Client({
                region: "auto",
                endpoint: process.env.R2_ENDPOINT!,
                forcePathStyle: true,
                credentials: {
                    accessKeyId: process.env.R2_ACCESS_KEY_ID!,
                    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY!
                }
            }),
            process.env.R2_BUCKET!,
            process.env.R2_PUBLIC_URL ?? "https://cdn.raidhub.io"
        )
    }

    async presignUpload(userId: string, type: ProfilePictureType, size: number) {
        if (size > PROFILE_PICTURE_MAX_BYTES) throw new RangeError("Profile picture is too large")

        const key = `${this.prefix(userId)}${v4()}.${type.split("/")[1]}`
        const uploadUrl = await getSignedUrl(
            this.s3,
            new PutObjectCommand({
                Bucket: this.bucket,
                Key: key,
                ContentType: type,
                ContentLength: size
            }),
            // Signing both headers makes the store refuse a different type or length.
            { expiresIn: 30, signableHeaders: new Set(["content-type", "content-length"]) }
        )

        return { uploadUrl, contentType: type, publicUrl: `${this.publicUrl}/${key}` }
    }

    isUploadOf(userId: string, url: string) {
        const base = `${this.publicUrl}/${this.prefix(userId)}`
        return url.startsWith(base) && UPLOAD_NAME.test(url.slice(base.length))
    }

    private prefix(userId: string) {
        return `profile/${userId}/`
    }
}
