type EmblemInputs = {
    preferredHash: number | null | undefined
    equippedHash: number | undefined
    equippedIconPath: string | undefined
    fallbackIconPath: string | null | undefined
}

/** The chosen emblem decides the banner only; the picture is always what the player has equipped. */
export class ProfileEmblem {
    static resolve({
        preferredHash,
        equippedHash,
        equippedIconPath,
        fallbackIconPath
    }: EmblemInputs) {
        return {
            bannerHash: preferredHash ?? equippedHash,
            iconPath: equippedIconPath ?? fallbackIconPath ?? undefined
        }
    }
}
