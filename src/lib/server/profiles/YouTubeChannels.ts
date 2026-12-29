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

/** What a channel is called, read from its public feed, which needs no API key. */
export class YouTubeChannels {
    constructor(private readonly fetchFn: typeof fetch = pageReadFetch) {}

    /** Null when there is no such channel. */
    async name(channelId: string) {
        const res = await this.fetchFn(
            `https://www.youtube.com/feeds/videos.xml?channel_id=${encodeURIComponent(channelId)}`,
            { cache: "no-store" }
        )
        if (res.status === 404) return null

        const title = res.ok ? /<title>([^<]+)<\/title>/.exec(await res.text())?.[1] : undefined
        if (title === undefined) {
            throw new Error(`YouTube channel feed answered ${res.status} without a name`)
        }
        return title.replace(/&(amp|lt|gt|quot|apos|#39);/g, entity => ENTITIES[entity] ?? entity)
    }
}
