// eslint-disable-next-line @typescript-eslint/no-var-requires
const reservedVanitySlugs = require("./routing/reserved-vanity-slugs.json")
// eslint-disable-next-line @typescript-eslint/no-var-requires
const sessionCookies = require("./routing/session-cookies.json")
// eslint-disable-next-line @typescript-eslint/no-var-requires
const { withSentryConfig } = require("@sentry/nextjs")
// eslint-disable-next-line @typescript-eslint/no-var-requires
const withBundleAnalyzer = require("@next/bundle-analyzer")({
    enabled: process.env.ANALYZE === "true"
})

/** @type {import('next').NextConfig} */
const nextConfig = {
    // Together with experimental.agentUpgrade, stops Next writing AGENTS.md; CLAUDE.md is the guide here.
    agentRules: false,
    serverExternalPackages: ["supports-color"],
    outputFileTracingIncludes: {
        "/**/*": ["./node_modules/.prisma/client/query_compiler_bg.wasm"]
    },
    experimental: {
        agentUpgrade: false,
        // Next 15 defaults both to 0; these are the Next 14 client router cache durations (seconds).
        staleTimes: { dynamic: 30, static: 180 }
    },
    // workerd has no filesystem, so files imported with ?inline are embedded as data URLs.
    webpack: config => {
        // Next's image loader would turn the png into a JS module, so keep it off ?inline imports.
        for (const rule of config.module.rules) {
            if (
                rule.test instanceof RegExp &&
                rule.resourceQuery?.not &&
                rule.test.test("logo.png")
            ) {
                rule.resourceQuery.not.push(/inline/)
            }
        }
        config.module.rules.push({
            test: /\.(ttf|png)$/,
            resourceQuery: /inline/,
            type: "asset",
            parser: { dataUrlCondition: { maxSize: Infinity } }
        })
        return config
    },
    reactStrictMode: false,
    // Every value here is inlined into the client bundle wherever client code references it, so only add values that are safe to publish. BUNGIE_API_KEY and RAIDHUB_API_KEY are browser keys bound to the site origin; real secrets must never be listed.
    env: {
        APP_ENV: process.env.APP_ENV,
        APP_VERSION: process.env.APP_VERSION,
        DEPLOY_URL: process.env.DEPLOY_URL,
        BUNGIE_API_KEY: process.env.BUNGIE_API_KEY,
        RAIDHUB_API_URL: process.env.RAIDHUB_API_URL ?? "https://api.raidhub.io",
        RAIDHUB_API_KEY: process.env.RAIDHUB_API_KEY,
        SENTRY_DSN: process.env.SENTRY_DSN,
        SENTRY_ENVIRONMENT: process.env.SENTRY_ENVIRONMENT,
        SENTRY_RELEASE: process.env.SENTRY_RELEASE
    },
    images: {
        remotePatterns: [{ protocol: "https", hostname: "cdn.raidhub.io" }]
    },
    // Result pages for a typed query stay out of search indexes.
    headers: async () => [
        {
            source: "/search",
            has: [{ type: "query", key: "q" }],
            headers: [{ key: "X-Robots-Tag", value: "noindex" }]
        }
    ],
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
            // A visitor with no session cookie has no session, so no function needs to run to say so.
            {
                source: "/api/auth/session",
                destination: "/signed-out-session.json",
                missing: sessionCookies.map(key => ({ type: "cookie", key }))
            },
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
