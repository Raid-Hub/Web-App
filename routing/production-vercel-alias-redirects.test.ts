import { describe, expect, test } from "bun:test"
import {
    CANONICAL_ORIGIN,
    PRODUCTION_VERCEL_ALIAS_HOSTS,
    productionVercelAliasRedirects
} from "./production-vercel-alias-redirects.js"

type HostRedirectRule = {
    source: string
    has: { type: string; value: string }[]
    destination: string
    permanent: boolean
}

/** Mirrors Next.js `matchHas` host handling: strip the port, lowercase, full-string regex. */
function hostMatchesRedirect(hostHeader: string): boolean {
    const hostname = hostHeader.split(":", 1)[0]?.toLowerCase() ?? ""
    return (productionVercelAliasRedirects() as HostRedirectRule[]).some(rule =>
        rule.has.some(condition => new RegExp("^" + condition.value + "$").test(hostname))
    )
}

describe("production Vercel alias redirects", () => {
    test("only the live production and main-branch aliases are listed", () => {
        expect([...PRODUCTION_VERCEL_ALIAS_HOSTS]).toEqual([
            "raid-hub-raidhub.vercel.app",
            "raid-hub-git-main-raidhub.vercel.app"
        ])
    })

    test("each listed alias matches, including mixed case and a port", () => {
        for (const host of PRODUCTION_VERCEL_ALIAS_HOSTS) {
            expect(hostMatchesRedirect(host)).toBe(true)
            expect(hostMatchesRedirect(host.toUpperCase())).toBe(true)
            expect(hostMatchesRedirect(`${host}:443`)).toBe(true)
        }
    })

    test("preview, deployment-hash, localhost, and canonical hosts do not match", () => {
        const unmatchedHosts = [
            "raidhub.io",
            "www.raidhub.io",
            "staging.raidhub.io",
            "localhost",
            "localhost:3000",
            "127.0.0.1",
            "raid-hub.vercel.app",
            "raid-hub-git-cursor-redirect-vercel-aliases-c720-raidhub.vercel.app",
            "raid-hub-git-owen-fixpgcr-og-style-guide-raidhub.vercel.app",
            "raid-hub-abc123xyz-raidhub.vercel.app",
            "raid-1219c7ws2-raidhub.vercel.app"
        ]

        for (const host of unmatchedHosts) {
            expect(hostMatchesRedirect(host)).toBe(false)
        }
    })

    test("an unescaped dot would treat a lookalike hostname as a production alias", () => {
        // Next.js compiles has.value as a regex, so "." must not stay a wildcard.
        expect(hostMatchesRedirect("raid-hub-raidhubXvercel.app")).toBe(false)
        expect(hostMatchesRedirect("raid-hub-git-main-raidhubXvercel.app")).toBe(false)
    })

    test("each rule is a permanent redirect to raidhub.io that keeps the path", () => {
        const rules = productionVercelAliasRedirects() as HostRedirectRule[]
        expect(rules).toHaveLength(PRODUCTION_VERCEL_ALIAS_HOSTS.length)

        for (const [index, rule] of rules.entries()) {
            const host = PRODUCTION_VERCEL_ALIAS_HOSTS[index]
            expect(rule.permanent).toBe(true)
            expect(rule.source).toBe("/:path*")
            expect(rule.destination).toBe(`${CANONICAL_ORIGIN}/:path*`)
            expect(rule.has).toEqual([
                {
                    type: "host",
                    value: host.replaceAll(".", "\\.")
                }
            ])
        }
    })
})
