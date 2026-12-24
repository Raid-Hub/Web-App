import { z } from "zod"

const text = z.string().optional()

const serverEnvSchema = z
    .object({
        APP_ENV: z.enum(["local", "preview", "staging", "production"]).optional(),
        BUNGIE_API_KEY: text,
        BUNGIE_CLIENT_ID: text,
        BUNGIE_CLIENT_SECRET: text,
        RAIDHUB_API_KEY: text,
        NEXTAUTH_SECRET: text,
        AUTH_SECRET: text,
        NEW_AUTH_ENABLED: z.enum(["true", "false"]).optional(),
        AUTH_ISSUER: text,
        AUTH_CLIENT_ID: text,
        AUTH_REDIRECT_URI: text,
        TURSO_DATABASE_URL: text,
        TURSO_AUTH_TOKEN: text,
        R2_ENDPOINT: text,
        R2_BUCKET: text,
        R2_ACCESS_KEY_ID: text,
        R2_SECRET_ACCESS_KEY: text,
        R2_PUBLIC_URL: text
    })
    .superRefine((env, ctx) => {
        const mustSet = (name: keyof typeof env, message = "is required") => {
            if (!env[name]) ctx.addIssue({ code: z.ZodIssueCode.custom, path: [name], message })
        }

        mustSet("BUNGIE_API_KEY")
        mustSet("BUNGIE_CLIENT_ID")
        mustSet("BUNGIE_CLIENT_SECRET")
        mustSet("RAIDHUB_API_KEY")
        if (!env.AUTH_SECRET) mustSet("NEXTAUTH_SECRET", "or AUTH_SECRET is required")
        if (env.NEW_AUTH_ENABLED === "true") {
            mustSet("AUTH_ISSUER", "is required when NEW_AUTH_ENABLED is true")
            mustSet("AUTH_CLIENT_ID", "is required when NEW_AUTH_ENABLED is true")
            mustSet("AUTH_REDIRECT_URI", "is required when NEW_AUTH_ENABLED is true")
        }
        if (env.APP_ENV !== "local") {
            mustSet("TURSO_DATABASE_URL", "is required unless APP_ENV is local")
            mustSet("TURSO_AUTH_TOKEN", "is required unless APP_ENV is local")
            mustSet("R2_ENDPOINT", "is required unless APP_ENV is local")
            mustSet("R2_BUCKET", "is required unless APP_ENV is local")
            mustSet("R2_ACCESS_KEY_ID", "is required unless APP_ENV is local")
            mustSet("R2_SECRET_ACCESS_KEY", "is required unless APP_ENV is local")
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
