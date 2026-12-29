import { type Session } from "next-auth"
import { z } from "zod"
import { prisma } from "~/lib/server/prisma"
import { AccessTokenClaimsReader, type AccessTokenClaims } from "./AccessTokenClaims"
import { AuthServiceClient, type AuthServiceTokens } from "./AuthServiceClient"
import { AuthServiceConfig } from "./AuthServiceConfig"
import { BungieSessionAccess } from "./BungieSessionAccess"
import { CookieSealer } from "./CookieSealer"

const REFRESH_WINDOW_MS = 60_000
export const SESSION_MAX_AGE_SECONDS = 30 * 24 * 60 * 60

const storedSessionSchema = z.object({
    accessToken: z.string(),
    refreshToken: z.string(),
    accessExpiresAt: z.number(),
    bungieAccess: z.object({ value: z.string(), expiresAt: z.number() }).optional(),
    bungieError: z.enum(["reauth_required", "unavailable"]).optional()
})

export type StoredSession = z.infer<typeof storedSessionSchema>

export type CookieReader = {
    get(name: string): { value: string } | undefined
}

export type ResolvedSession = {
    session: Session | null
    rotated: StoredSession | null
}

export class NewAuthSessions {
    constructor(
        private readonly config: AuthServiceConfig,
        private readonly client: AuthServiceClient,
        private readonly sealer: CookieSealer
    ) {}

    static fromEnv() {
        const config = AuthServiceConfig.fromEnv()
        return new NewAuthSessions(
            config,
            new AuthServiceClient(config),
            new CookieSealer(config.secret)
        )
    }

    get cookieName() {
        return this.config.sessionCookieName
    }

    seal(stored: StoredSession) {
        return this.sealer.seal(stored)
    }

    fromTokens(tokens: AuthServiceTokens): StoredSession {
        return storedSessionSchema.parse(tokens)
    }

    private async stored(cookies: CookieReader) {
        const raw = cookies.get(this.cookieName)?.value
        return raw ? this.sealer.unseal(raw, storedSessionSchema) : null
    }

    /** Revokes the website's grant for the session in the cookie, if there is one. */
    async revoke(cookies: CookieReader) {
        const stored = await this.stored(cookies)
        if (stored) await this.client.revoke(stored.refreshToken)
    }

    /** Removes the signed-in person's access at the auth service. False when it was not confirmed. */
    async disconnect(cookies: CookieReader) {
        const stored = await this.stored(cookies)
        return stored ? this.client.disconnect(stored.refreshToken) : false
    }

    /**
     * Rotation consumes the refresh token, so only call sites that can write the cookie back
     * (route handlers) may pass `refresh: true`. Server components read what the cookie holds.
     */
    async resolve(cookies: CookieReader, options: { refresh: boolean }): Promise<ResolvedSession> {
        const stored = await this.stored(cookies)
        if (!stored) return { session: null, rotated: null }

        let current = stored
        let rotated: StoredSession | null = null
        let refreshUnavailable = false

        if (options.refresh && stored.accessExpiresAt - Date.now() <= REFRESH_WINDOW_MS) {
            const result = await this.client.refresh(stored.refreshToken)
            if (result.ok) {
                current = rotated = BungieSessionAccess.carryOver(
                    this.fromTokens(result.tokens),
                    stored
                )
            } else if (result.reason === "rejected") {
                return { session: null, rotated: null }
            } else {
                refreshUnavailable = true
            }
        }

        const claims = AccessTokenClaimsReader.read(current.accessToken)
        if (!claims) return { session: null, rotated: null }

        return {
            session: await this.buildSession(current, claims, refreshUnavailable),
            rotated
        }
    }

    /**
     * The website's own database is still the source for display name, image and Destiny profile
     * details until application data moves to the API, so those are looked up by Bungie id. The
     * session user id stays the Bungie membership id for the same reason: procedures that read
     * that database key on it.
     */
    private async buildSession(
        stored: StoredSession,
        claims: AccessTokenClaims,
        refreshUnavailable: boolean
    ): Promise<Session> {
        const bungieMembershipId = claims.bungieMembershipIds[0]
        const record = bungieMembershipId
            ? await prisma.user.findUnique({
                  where: { id: bungieMembershipId },
                  select: {
                      name: true,
                      image: true,
                      createdAt: true,
                      profiles: {
                          select: {
                              isPrimary: true,
                              destinyMembershipId: true,
                              destinyMembershipType: true,
                              vanity: true
                          }
                      }
                  }
              })
            : null

        const accessTokenLive = stored.accessExpiresAt > Date.now()
        const profiles = record?.profiles ?? []

        return {
            user: {
                id: bungieMembershipId ?? claims.sub,
                name: record?.name ?? null,
                image: record?.image ?? null,
                createdAt: record?.createdAt ?? new Date(stored.accessExpiresAt),
                role: claims.role.toUpperCase() === "ADMIN" ? "ADMIN" : "USER",
                bungieAccount: {
                    refreshToken: null,
                    accessToken: null,
                    expiresAt: null,
                    refreshExpiresAt: null
                },
                raidHubAccessToken: null,
                profiles
            },
            primaryDestinyMembershipId: profiles.find(p => p.isPrimary)?.destinyMembershipId,
            raidHubAccessToken: accessTokenLive
                ? {
                      value: stored.accessToken,
                      expires: new Date(stored.accessExpiresAt).toISOString()
                  }
                : undefined,
            bungieAccessToken: BungieSessionAccess.token(stored),
            errors: [
                ...(refreshUnavailable ? ["RaidHubAuthorizationError"] : []),
                ...BungieSessionAccess.errors(stored)
            ],
            expires: new Date(Date.now() + SESSION_MAX_AGE_SECONDS * 1000)
        } as unknown as Session
    }
}
