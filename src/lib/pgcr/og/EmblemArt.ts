import type { BungieClientProtocol } from "bungie-net-core"
import { getDestinyEntityDefinition } from "bungie-net-core/endpoints/Destiny2"
import { type DestinyInventoryItemDefinition } from "bungie-net-core/models"
import { bungieBannerEmblemUrl, bungieProfileIconUrl } from "~/lib/destiny"

export interface EmblemImages {
    banner: string
    icon: string
}

/** Looks up emblem art one definition at a time, because the full manifest is not available on the server. */
export class EmblemArt {
    constructor(private readonly bungie: BungieClientProtocol) {}

    /** Null when the art cannot be resolved, so one bad emblem never fails the whole image. */
    async find(hash: number): Promise<EmblemImages | null> {
        try {
            const res = await getDestinyEntityDefinition(this.bungie, {
                entityType: "DestinyInventoryItemDefinition",
                hashIdentifier: hash
            })
            const emblem = res.Response as DestinyInventoryItemDefinition | undefined
            if (!emblem) return null

            return {
                banner: bungieBannerEmblemUrl(emblem),
                icon: bungieProfileIconUrl(emblem.secondaryOverlay)
            }
        } catch {
            return null
        }
    }
}
