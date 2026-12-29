export const SOCIAL_PROVIDERS = ["discord", "twitter", "twitch", "youtube", "speedrun"] as const

export type SocialProvider = (typeof SOCIAL_PROVIDERS)[number]

export type SocialLinkResult =
    | { ok: true; displayName: string; url: string | null }
    /** A channel link carries no name, so whoever stores it has to look one up. */
    | { ok: true; displayName: null; url: string; youtubeChannelId: string }
    | { ok: false; reason: "invalid" | "youtubeHandle" }

const invalid = { ok: false, reason: "invalid" } as const

/** The path of a pasted link on one of these hosts, or null when the input is not such a link. */
const pathOn = (hosts: readonly string[], input: string) => {
    if (!hosts.some(host => new RegExp(`^(https?://)?(www\\.)?${host}/`, "i").test(input))) {
        return null
    }
    const { pathname } = new URL(input.includes("://") ? input : `https://${input}`)
    return pathname.slice(1).replace(/\/$/, "")
}

/** The path as it was typed, since URL parsing percent-encodes anything outside ASCII; null when the encoding is broken. */
const decoded = (path: string) => {
    try {
        return decodeURIComponent(path)
    } catch {
        return null
    }
}

const handle = (value: string, pattern: RegExp) => {
    const name = value.replace(/^@/, "")
    return pattern.test(name) ? name : null
}

/** Turns what a person typed into the name and link their profile shows. Nothing is checked with the provider. */
export class SocialLinks {
    private static readonly parsers: Record<SocialProvider, (input: string) => SocialLinkResult> = {
        discord: input => {
            const name = handle(input, /^[\w.]{2,32}$/)
            return name ? { ok: true, displayName: name, url: null } : invalid
        },
        twitter: input => {
            const path = pathOn(["twitter\\.com", "x\\.com"], input) ?? input
            const name = handle(path, /^\w{1,15}$/)
            return name
                ? { ok: true, displayName: `@${name}`, url: `https://x.com/${name}` }
                : invalid
        },
        twitch: input => {
            const name = handle(pathOn(["twitch\\.tv"], input) ?? input, /^\w{1,25}$/)
            return name
                ? { ok: true, displayName: name, url: `https://twitch.tv/${name}` }
                : invalid
        },
        youtube: input => {
            const path = pathOn(["youtube\\.com"], input)
            const value = path === null ? input : decoded(path)
            if (value === null) return invalid
            const channel = /^channel\/(UC[\w-]{22})$/.exec(value)?.[1]
            if (channel) {
                const url = `https://youtube.com/channel/${channel}`
                return { ok: true, displayName: null, url, youtubeChannelId: channel }
            }
            // Otherwise only an @handle names a channel without asking YouTube
            if (/^(channel|c|user)\//.test(value) || /^[\w.-]+$/.test(input)) {
                return { ok: false, reason: "youtubeHandle" }
            }
            // Some scripts allow one-character handles, and many use combining marks
            const name = value.startsWith("@")
                ? handle(value, /^[\p{L}\p{M}\p{N}_.·-]{1,30}$/u)
                : null
            return name
                ? { ok: true, displayName: `@${name}`, url: `https://youtube.com/@${name}` }
                : invalid
        },
        speedrun: input => {
            const path = pathOn(["speedrun\\.com"], input)
            const value = path === null ? input : decoded(/^users\/([^/]+)$/.exec(path)?.[1] ?? "")
            const name = value === null ? null : handle(value, /^[\p{L}\p{N}_.-]{1,30}$/u)
            return name && !/^\.+$/.test(name)
                ? {
                      ok: true,
                      displayName: name,
                      url: `https://speedrun.com/users/${encodeURIComponent(name)}`
                  }
                : invalid
        }
    }

    static parse(provider: SocialProvider, input: string): SocialLinkResult {
        return SocialLinks.parsers[provider](input.trim().split(/[?#]/)[0] ?? "")
    }
}
