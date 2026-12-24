// Raster formats only: SVG can carry script.
export const PROFILE_PICTURE_TYPES = ["image/png", "image/jpeg", "image/gif", "image/webp"] as const

export type ProfilePictureType = (typeof PROFILE_PICTURE_TYPES)[number]

export const isProfilePictureType = (type: string): type is ProfilePictureType =>
    (PROFILE_PICTURE_TYPES as readonly string[]).includes(type)

export const PROFILE_PICTURE_MAX_BYTES = 256_000
