import { bungieIconUrl } from "~/lib/destiny"

export class ModifierArt {
    constructor(private readonly load: (url: string) => Promise<Response>) {}

    /** Null when there is no icon to draw: the image renderer fails on a URL that does not load. */
    async find(iconPath: string | null): Promise<string | null> {
        if (!iconPath) return null
        try {
            const res = await this.load(bungieIconUrl(iconPath))
            if (!res.ok) return null
            return `data:image/png;base64,${Buffer.from(await res.arrayBuffer()).toString("base64")}`
        } catch {
            return null
        }
    }
}
