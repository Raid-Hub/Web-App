import { z } from "zod"

const text = z.string().optional()

const serverEnvSchema = z
    .object({
        APP_ENV: z.enum(["local", "preview", "staging", "production"]).optional(),
        BUNGIE_API_KEY: text,
        RAIDHUB_API_KEY: text,
        NEXTAUTH_SECRET: text,
        AUTH_SECRET: text,
        AUTH_ISSUER: text,
        AUTH_CLIENT_ID: text,
        AUTH_REDIRECT_URI: text,
        TURSO_DATABASE_URL: text,
        TURSO_AUTH_TOKEN: text
    })
    .superRefine((env, ctx) => {
        const mustSet = (name: keyof typeof env, message = "is required") => {
            if (!env[name]) ctx.addIssue({ code: z.ZodIssueCode.custom, path: [name], message })
        }

        mustSet("BUNGIE_API_KEY")
        mustSet("RAIDHUB_API_KEY")
        if (!env.AUTH_SECRET) mustSet("NEXTAUTH_SECRET", "or AUTH_SECRET is required")
        mustSet("AUTH_ISSUER")
        mustSet("AUTH_CLIENT_ID")
        mustSet("AUTH_REDIRECT_URI")
        if (env.APP_ENV !== "local") {
            mustSet("TURSO_DATABASE_URL", "is required unless APP_ENV is local")
            mustSet("TURSO_AUTH_TOKEN", "is required unless APP_ENV is local")
        }
    })

export class ServerEnvironment {
    static assertValid(source: NodeJS.ProcessEnv) {
        const result = serverEnvSchema.safeParse(source)
        if (result.success) return

        const lines = result.error.issues.map(
            issue => `  ${issue.path.join(".")}: ${issue.message}`
        )
        throw new Error(
            `Invalid environment variables. Set them in .env.local or the host's env store (see example.env):\n${lines.join("\n")}`
        )
    }
}
