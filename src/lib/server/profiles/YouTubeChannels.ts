import "server-only"

import { pageReadFetch } from "~/lib/server/saferFetch"

const ENTITIES: Record<string, string> = {
    "&amp;": "&",
    "&lt;": "<",
    "&gt;": ">",
    "&quot;": '"',
    "&apos;": "'",
    "&#39;": "'"
}

/** What a channel is called, read from its public page, which needs no API key. */
export class YouTubeChannels {
    constructor(private readonly fetchFn: typeof fetch = pageReadFetch) {}

    /** Null when there is no such channel. */
    async name(channelId: string) {
        const res = await this.fetchFn(
            `https://www.youtube.com/channel/${encodeURIComponent(channelId)}`,
            // English so that the missing channel message below can be recognised
            { cache: "no-store", headers: { "Accept-Language": "en" } }
        )
        if (res.status === 404) return null

        const page = res.ok ? await res.text() : ""
        const title = /<meta property="og:title" content="([^"]+)"/.exec(page)?.[1]
        if (title !== undefined) {
            return title.replace(
                /&(amp|lt|gt|quot|apos|#39);/g,
                entity => ENTITIES[entity] ?? entity
            )
        }
        // A missing channel is answered with 200 and this message
        if (page.includes("This channel does not exist.")) return null
        throw new Error(`YouTube channel page answered ${res.status} without a name`)
    }
}
