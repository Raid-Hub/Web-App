import { S3Client } from "@aws-sdk/client-s3"
import { createPresignedPost } from "@aws-sdk/s3-presigned-post"
import { v4 } from "uuid"
import { type ProfilePictureType } from "~/lib/profile/ProfilePictureTypes"

const MAX_BYTES = 256_000

const UPLOAD_NAME = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}\.(png|jpeg|gif|webp)$/

export class ProfilePictureStorage {
    constructor(
        private readonly s3: S3Client,
        private readonly bucket: string
    ) {}

    static fromEnv() {
        return new ProfilePictureStorage(
            new S3Client({
                region: process.env.AWS_S3_REGION!,
                credentials: {
                    accessKeyId: process.env.AWS_S3_ACCESS_KEY_ID!,
                    secretAccessKey: process.env.AWS_S3_SECRET_ACCESS_KEY!
                }
            }),
            process.env.AWS_S3_BUCKET_NAME!
        )
    }

    presignUpload(userId: string, type: ProfilePictureType) {
        return this.presign(`${this.prefix(userId)}${v4()}.${type.split("/")[1]}`, type)
    }

    async isUploadOf(userId: string, url: string) {
        const prefix = this.prefix(userId)
        // The client stores the upload as the post URL followed by the key.
        const base = (await this.presign(prefix, "image/png")).url + prefix
        return url.startsWith(base) && UPLOAD_NAME.test(url.slice(base.length))
    }

    private prefix(userId: string) {
        return `profile/${userId}/`
    }

    private presign(key: string, type: ProfilePictureType) {
        return createPresignedPost(this.s3, {
            Bucket: this.bucket,
            Key: key,
            Expires: 30,
            Fields: { "Content-Type": type },
            Conditions: [
                ["content-length-range", 0, MAX_BYTES],
                ["eq", "$Content-Type", type]
            ]
        })
    }
}
