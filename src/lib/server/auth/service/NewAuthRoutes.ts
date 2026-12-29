import { NextResponse, type NextRequest } from "next/server"
import { z } from "zod"
import { captureServerException } from "~/lib/sentry/capture"
import { AccessTokenClaimsReader } from "./AccessTokenClaims"
import { AuthServiceClient } from "./AuthServiceClient"
import { AuthServiceConfig } from "./AuthServiceConfig"
import { Base64Url } from "./Base64Url"
import { CookieSealer } from "./CookieSealer"
import { NewAuthSessions, SESSION_MAX_AGE_SECONDS, type StoredSession } from "./NewAuthSessions"
import { NewAuthUserRecords } from "./NewAuthUserRecords"
import { Pkce } from "./Pkce"
import { ReturnTarget } from "./ReturnTarget"

const FLOW_MAX_AGE_SECONDS = 600

const flowSchema = z.object({
    state: z.string(),
    verifier: z.string(),
    returnTo: z.string()
})

/**
 * Serves the website's sign-in against the auth service. Login and callback have routes of their
 * own; `compat` answers the handful of Auth.js endpoints that next-auth/react calls so the existing
 * client code keeps working unchanged while the flag is on.
 */
export class NewAuthRoutes {
    private constructor(
        private readonly config: AuthServiceConfig,
        private readonly client: AuthServiceClient,
        private readonly sealer: CookieSealer,
        private readonly sessions: NewAuthSessions,
        private readonly records: NewAuthUserRecords
    ) {}

    static fromEnv() {
        const config = AuthServiceConfig.fromEnv()
        const client = new AuthServiceClient(config)
        const sealer = new CookieSealer(config.secret)
        return new NewAuthRoutes(
            config,
            client,
            sealer,
            new NewAuthSessions(config, client, sealer),
            new NewAuthUserRecords()
        )
    }

    private get flowCookieName() {
        return this.config.secureCookies ? "__Secure-raidhub.auth-flow" : "raidhub.auth-flow"
    }

    private returnTarget(candidate: string | null | undefined) {
        return ReturnTarget.resolve(candidate, this.config.origin)
    }

    async login(req: NextRequest) {
        const pkce = await Pkce.create()
        const state = Base64Url.encode(crypto.getRandomValues(new Uint8Array(16)))
        const url = await this.client
            .authorizationUrl({ state, codeChallenge: pkce.challenge })
            .catch(() => null)
        if (!url) {
            return NextResponse.redirect(
                new URL("/auth/error?error=AuthServiceUnavailable", this.config.origin)
            )
        }

        const res = NextResponse.redirect(url)
        res.cookies.set(
            this.flowCookieName,
            await this.sealer.seal({
                state,
                verifier: pkce.verifier,
                returnTo: this.returnTarget(req.nextUrl.searchParams.get("callbackUrl"))
            }),
            this.cookieOptions(FLOW_MAX_AGE_SECONDS)
        )
        return res
    }

    async callback(req: NextRequest) {
        const raw = req.cookies.get(this.flowCookieName)?.value
        const flow = raw ? await this.sealer.unseal(raw, flowSchema) : null
        const params = req.nextUrl.searchParams

        const failure = (error: string) => {
            const res = NextResponse.redirect(
                new URL(`/auth/error?error=${error}`, this.config.origin)
            )
            res.cookies.delete(this.flowCookieName)
            return res
        }

        if (params.get("error")) return failure("AuthServiceDenied")
        const code = params.get("code")
        if (!flow || !code || params.get("state") !== flow.state) return failure("InvalidState")

        const result = await this.client.exchangeCode(code, flow.verifier)
        if (!result.ok) return failure("TokenExchange")

        await this.syncUserRecords(result.tokens.accessToken)

        const res = NextResponse.redirect(new URL(flow.returnTo, this.config.origin))
        res.cookies.delete(this.flowCookieName)
        await this.writeSession(res, this.sessions.fromTokens(result.tokens))
        return res
    }

    /** A failure here must not block sign-in; the next sign-in tries again. */
    private async syncUserRecords(accessToken: string) {
        const bungieMembershipId = AccessTokenClaimsReader.read(accessToken)?.bungieMembershipIds[0]
        if (!bungieMembershipId) return
        await this.records.sync(bungieMembershipId).catch((err: unknown) => {
            captureServerException(err, {
                tags: { area: "session", operation: "new_login_user_records" }
            })
        })
    }

    /** Returns null for paths Auth.js should keep handling. */
    async compat(req: NextRequest): Promise<Response | null> {
        const action = req.nextUrl.pathname.replace(/^\/api\/auth\//, "")

        if (action === "session") return this.session(req)
        if (action === "csrf" && req.method === "GET") return NextResponse.json({ csrfToken: "" })
        if (action === "signin/bungie" && req.method === "POST") {
            const form = await req.formData()
            const callbackUrl = form.get("callbackUrl")
            const target = new URL("/api/auth/new/login", this.config.origin)
            target.searchParams.set(
                "callbackUrl",
                this.returnTarget(typeof callbackUrl === "string" ? callbackUrl : null)
            )
            return NextResponse.json({ url: target.toString() })
        }
        if (action === "signout" && req.method === "POST") {
            // There is no CSRF token on this path, so only the site's own pages may sign a person out
            if (req.headers.get("origin") !== this.config.origin) {
                return NextResponse.json({ error: "cross_site_request" }, { status: 403 })
            }
            const form = await req.formData()
            const callbackUrl = form.get("callbackUrl")
            const returnTo = new URL(
                this.returnTarget(typeof callbackUrl === "string" ? callbackUrl : null),
                this.config.origin
            )
            await this.sessions.revoke(req.cookies)
            const res = NextResponse.json({ url: this.client.logoutUrl(returnTo).toString() })
            res.cookies.delete(this.sessions.cookieName)
            return res
        }
        return null
    }

    private async session(req: NextRequest) {
        const { session, rotated } = await this.sessions.resolve(req.cookies, { refresh: true })
        const res = NextResponse.json(session, { headers: { "Cache-Control": "no-store" } })
        if (rotated) await this.writeSession(res, rotated)
        return res
    }

    private async writeSession(res: NextResponse, stored: StoredSession) {
        res.cookies.set(
            this.sessions.cookieName,
            await this.sessions.seal(stored),
            this.cookieOptions(SESSION_MAX_AGE_SECONDS)
        )
    }

    private cookieOptions(maxAge: number) {
        return {
            httpOnly: true,
            sameSite: "lax" as const,
            secure: this.config.secureCookies,
            path: "/",
            maxAge
        }
    }
}
