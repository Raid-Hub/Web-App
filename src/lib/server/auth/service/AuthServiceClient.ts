import { z } from "zod"
import { type AuthServiceConfig } from "./AuthServiceConfig"

const metadataSchema = z.object({
    authorization_endpoint: z.string().url(),
    token_endpoint: z.string().url()
})

const tokenResponseSchema = z.object({
    access_token: z.string(),
    refresh_token: z.string(),
    expires_in: z.number().positive(),
    bungie: z
        .union([
            z.object({ access_token: z.string(), expires_in: z.number().nonnegative() }),
            z.object({ error: z.enum(["reauth_required", "unavailable"]) })
        ])
        .optional()
})

export type AuthServiceTokens = {
    accessToken: string
    refreshToken: string
    accessExpiresAt: number
    bungieAccess?: { value: string; expiresAt: number }
    bungieError?: "reauth_required" | "unavailable"
}

export type TokenResult =
    | { ok: true; tokens: AuthServiceTokens }
    | { ok: false; reason: "rejected" | "unavailable" }

const SCOPE = "raidhub:read raidhub:player raidhub:keys raidhub:admin"

export class AuthServiceClient {
    constructor(
        private readonly config: AuthServiceConfig,
        private readonly fetchFn: typeof fetch = fetch
    ) {}

    async authorizationUrl(params: { state: string; codeChallenge: string }) {
        const { authorization_endpoint } = await this.metadata()
        const url = new URL(authorization_endpoint)
        url.searchParams.set("response_type", "code")
        url.searchParams.set("client_id", this.config.clientId)
        url.searchParams.set("redirect_uri", this.config.redirectUri)
        url.searchParams.set("scope", SCOPE)
        url.searchParams.set("state", params.state)
        url.searchParams.set("code_challenge", params.codeChallenge)
        url.searchParams.set("code_challenge_method", "S256")
        return url
    }

    exchangeCode(code: string, codeVerifier: string) {
        return this.requestTokens({
            grant_type: "authorization_code",
            code,
            code_verifier: codeVerifier,
            redirect_uri: this.config.redirectUri
        })
    }

    refresh(refreshToken: string) {
        return this.requestTokens({ grant_type: "refresh_token", refresh_token: refreshToken })
    }

    /** Where the browser goes to end the auth service's own session, coming back to returnTo. */
    logoutUrl(returnTo: URL) {
        const url = new URL(`${this.config.issuer}/logout`)
        url.searchParams.set("client_id", this.config.clientId)
        url.searchParams.set("return_to", returnTo.toString())
        return url
    }

    /** Ends this website's grant. False when the auth service did not confirm it. */
    revoke(refreshToken: string) {
        return this.post("/revoke", refreshToken)
    }

    /** Removes the person's stored Bungie tokens and every app grant. False when nothing was confirmed removed. */
    disconnect(refreshToken: string) {
        return this.post("/account/disconnect", refreshToken)
    }

    private async post(path: string, token: string) {
        try {
            const res = await this.fetchFn(`${this.config.issuer}${path}`, {
                method: "POST",
                cache: "no-store",
                headers: { "Content-Type": "application/x-www-form-urlencoded" },
                body: new URLSearchParams({ token, client_id: this.config.clientId })
            })
            return res.ok
        } catch {
            return false
        }
    }

    private async metadata() {
        const res = await this.fetchFn(
            `${this.config.issuer}/.well-known/oauth-authorization-server`,
            { next: { revalidate: 3600 } }
        )
        if (!res.ok) throw new Error(`Auth service metadata returned ${res.status}`)
        return metadataSchema.parse(await res.json())
    }

    private async requestTokens(params: Record<string, string>): Promise<TokenResult> {
        let res: Response
        try {
            const { token_endpoint } = await this.metadata()
            res = await this.fetchFn(token_endpoint, {
                method: "POST",
                cache: "no-store",
                headers: { "Content-Type": "application/x-www-form-urlencoded" },
                body: new URLSearchParams({ ...params, client_id: this.config.clientId })
            })
        } catch {
            return { ok: false, reason: "unavailable" }
        }

        const throttled = res.status === 408 || res.status === 429
        if (!throttled && res.status >= 400 && res.status < 500)
            return { ok: false, reason: "rejected" }
        if (!res.ok) return { ok: false, reason: "unavailable" }

        const parsed = tokenResponseSchema.safeParse(await res.json().catch(() => null))
        if (!parsed.success) return { ok: false, reason: "unavailable" }

        const { bungie } = parsed.data
        return {
            ok: true,
            tokens: {
                accessToken: parsed.data.access_token,
                refreshToken: parsed.data.refresh_token,
                accessExpiresAt: Date.now() + parsed.data.expires_in * 1000,
                ...(bungie && "error" in bungie ? { bungieError: bungie.error } : {}),
                ...(bungie && "access_token" in bungie
                    ? {
                          bungieAccess: {
                              value: bungie.access_token,
                              expiresAt: Date.now() + bungie.expires_in * 1000
                          }
                      }
                    : {})
            }
        }
    }
}
