export type HeldBungieAccess = {
    bungieAccess?: { value: string; expiresAt: number }
    bungieError?: "reauth_required" | "unavailable"
}

export class BungieSessionAccess {
    /** A Bungie outage leaves the token already held, which may well still work. */
    static carryOver<T extends HeldBungieAccess>(next: T, previous: HeldBungieAccess): T {
        return next.bungieError === "unavailable"
            ? { ...next, bungieAccess: previous.bungieAccess }
            : next
    }

    static token({ bungieAccess }: HeldBungieAccess) {
        return bungieAccess && bungieAccess.expiresAt > Date.now()
            ? { value: bungieAccess.value, expires: new Date(bungieAccess.expiresAt).toISOString() }
            : undefined
    }

    /** The site signs the person out on this error, and signing in again gets a working token. */
    static errors({ bungieError }: HeldBungieAccess) {
        return bungieError === "reauth_required" ? (["ExpiredBungieRefreshToken"] as const) : []
    }
}
