import { z } from "zod"
import { PROFILE_PICTURE_MAX_BYTES, PROFILE_PICTURE_TYPES } from "~/lib/profile/ProfilePictureTypes"
import { ProfilePictureStorage } from "~/lib/server/profiles/ProfilePictureStorage"
import { protectedProcedure } from "../../.."

export const createPresignedProfilePicURL = protectedProcedure
    .input(
        z.object({
            fileType: z.enum(PROFILE_PICTURE_TYPES),
            fileSize: z.number().int().positive().max(PROFILE_PICTURE_MAX_BYTES)
        })
    )
    .mutation(({ input, ctx }) =>
        ProfilePictureStorage.fromEnv().presignUpload(
            ctx.session.user.id,
            input.fileType,
            input.fileSize
        )
    )
