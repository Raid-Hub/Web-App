export type WritableCookies = {
    set(name: string, value: string, options: CookieOptions): unknown
}

type CookieOptions = ReturnType<AuthServiceConfig["cookieOptions"]>

export class AuthServiceConfig {
    private constructor(
        readonly issuer: string,
        readonly clientId: string,
        readonly redirectUri: string,
        readonly secret: string
    ) {}

    static fromEnv(env: NodeJS.ProcessEnv = process.env) {
        const secret = env.AUTH_SECRET ?? env.NEXTAUTH_SECRET
        const missing = [
            ["AUTH_ISSUER", env.AUTH_ISSUER],
            ["AUTH_CLIENT_ID", env.AUTH_CLIENT_ID],
            ["AUTH_REDIRECT_URI", env.AUTH_REDIRECT_URI],
            ["AUTH_SECRET", secret]
        ]
            .filter(([, value]) => !value)
            .map(([name]) => name)

        if (missing.length > 0) {
            throw new Error(`These variables are not set: ${missing.join(", ")}`)
        }

        return new AuthServiceConfig(
            env.AUTH_ISSUER!.replace(/\/$/, ""),
            env.AUTH_CLIENT_ID!,
            env.AUTH_REDIRECT_URI!,
            secret!
        )
    }

    get origin() {
        return new URL(this.redirectUri).origin
    }

    get sessionCookieName() {
        return this.secureCookies ? "__Secure-raidhub.session" : "raidhub.session"
    }

    get secureCookies() {
        return this.origin.startsWith("https:")
    }

    cookieOptions(maxAge: number) {
        return {
            httpOnly: true,
            sameSite: "lax" as const,
            secure: this.secureCookies,
            path: "/",
            maxAge
        }
    }

    /** Sent with the attributes it was set with, which a __Secure- name requires. */
    expireCookie(cookies: WritableCookies, name: string) {
        cookies.set(name, "", this.cookieOptions(0))
    }
}
