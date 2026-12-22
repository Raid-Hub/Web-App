import { type BungieMembershipType } from "bungie-net-core/models"

type AuthError =
    | "BungieAccessTokenError"
    | "BungieAPIOffline"
    | "ExpiredBungieRefreshToken"
    | "RaidHubAuthorizationError"

type SessionToken = {
    value: string
    expires: string
}

export type Session = {
    user: {
        id: string
        name: string | null
        image: string | null
        createdAt: Date
        role: "USER" | "ADMIN"
        profiles: {
            isPrimary: boolean
            vanity: string | null
            destinyMembershipId: string
            destinyMembershipType: BungieMembershipType
        }[]
    }
    primaryDestinyMembershipId?: string
    bungieAccessToken?: SessionToken
    raidHubAccessToken?: SessionToken
    errors: AuthError[]
    expires: string
}
