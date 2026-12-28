/**
 * Production and main-branch Vercel aliases that still serve the live site.
 * Preview branch hosts (`raid-hub-git-<branch>-raidhub.vercel.app`) and
 * per-deployment hashes must stay off this list so PR previews keep working.
 *
 * `raid-hub.vercel.app` is omitted: it is not a project domain and currently
 * returns Vercel DEPLOYMENT_NOT_FOUND.
 */
const PRODUCTION_VERCEL_ALIAS_HOSTS = [
    "raid-hub-raidhub.vercel.app",
    "raid-hub-git-main-raidhub.vercel.app"
]

const CANONICAL_ORIGIN = "https://raidhub.io"

/** Next.js `has.value` is compiled as `^value$`, so hostname dots must be literal. */
function escapeHostForRedirectMatch(host) {
    return host.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
}

function productionVercelAliasRedirects() {
    return PRODUCTION_VERCEL_ALIAS_HOSTS.map(host => ({
        source: "/:path*",
        has: [
            {
                type: "host",
                value: escapeHostForRedirectMatch(host)
            }
        ],
        destination: `${CANONICAL_ORIGIN}/:path*`,
        permanent: true
    }))
}

module.exports = {
    CANONICAL_ORIGIN,
    PRODUCTION_VERCEL_ALIAS_HOSTS,
    productionVercelAliasRedirects
}
