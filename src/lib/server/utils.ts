import "server-only"

export const baseUrl = process.env.DEPLOY_URL ?? `https://localhost:${process.env.PORT ?? 3000}`
