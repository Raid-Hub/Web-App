// eslint-disable-next-line @typescript-eslint/no-var-requires
const reservedVanitySlugs = require("./routing/reserved-vanity-slugs.json")
// eslint-disable-next-line @typescript-eslint/no-var-requires
const { withSentryConfig } = require("@sentry/nextjs")
// eslint-disable-next-line @typescript-eslint/no-var-requires
const withBundleAnalyzer = require("@next/bundle-analyzer")({
    enabled: process.env.ANALYZE === "true"
})

/** @type {import('next').NextConfig} */
const nextConfig = {
    serverExternalPackages: ["supports-color"],
    outputFileTracingIncludes: {
        "/pgcr/*/opengraph-image": ["./src/app/pgcr/*/Inter-SemiBold.ttf", "./public/logo.png"]
    },
    experimental: {
        // Next 15 defaults both to 0; these are the Next 14 client router cache durations (seconds).
        staleTimes: { dynamic: 30, static: 180 }
    },
    reactStrictMode: false,
    compiler: {
        styledComponents: true
    },
    env: {
        APP_ENV: process.env.APP_ENV,
        APP_VERSION: process.env.APP_VERSION,
        DEPLOY_URL: process.env.DEPLOY_URL,
        BUNGIE_API_KEY: process.env.BUNGIE_API_KEY,
        RAIDHUB_API_URL: process.env.RAIDHUB_API_URL ?? "https://api.raidhub.io",
        RAIDHUB_API_KEY: process.env.RAIDHUB_API_KEY,
        SENTRY_DSN: process.env.SENTRY_DSN,
        NEXT_PUBLIC_SENTRY_DSN: process.env.NEXT_PUBLIC_SENTRY_DSN,
        SENTRY_ENVIRONMENT: process.env.SENTRY_ENVIRONMENT,
        SENTRY_RELEASE: process.env.SENTRY_RELEASE
    },
    images: {
        unoptimized: true
    },
    redirects: async () => {
        return [
            // Old profile URL with membershipType
            {
                source: "/profile/:membershipType/:destinyMembershipId",
                destination: "/profile/:destinyMembershipId",
                permanent: true
            },
            // Next Auth does not let us remove /api from the URL
            {
                source: "/api/auth/error",
                destination: "/auth/error",
                permanent: true
            }
        ]
    },
    rewrites: () => {
        const vanityExclusion = reservedVanitySlugs.map(slug => `${slug}$`).join("|")

        return [
            {
                destination: "/user/:vanity",
                // Keep in sync with routing/reserved-vanity-slugs.json (see scripts/check-vanity-slugs.mjs).
                source: `/:vanity((?!${vanityExclusion})[a-zA-Z0-9]+)`
            }
        ]
    }
}

module.exports = withSentryConfig(withBundleAnalyzer(nextConfig), {
    silent: !process.env.CI,
    widenClientFileUpload: true,
    org: process.env.SENTRY_ORG,
    project: process.env.SENTRY_PROJECT,
    authToken: process.env.SENTRY_AUTH_TOKEN
})
