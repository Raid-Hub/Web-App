export class AuthServiceConfig {
    private constructor(
        readonly issuer: string,
        readonly clientId: string,
        readonly redirectUri: string,
        readonly secret: string
    ) {}

    static isEnabled(env: NodeJS.ProcessEnv = process.env) {
        return env.NEW_AUTH_ENABLED === "true"
    }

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
            throw new Error(
                `NEW_AUTH_ENABLED is true but these variables are not set: ${missing.join(", ")}`
            )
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
}
