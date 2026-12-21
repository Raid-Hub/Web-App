import "server-only"

export const baseUrl =
    process.env.DEPLOY_URL ??
    (process.env.VERCEL_URL
        ? `https://${process.env.VERCEL_URL}`
        : `https://localhost:${process.env.PORT ?? 3000}`)
