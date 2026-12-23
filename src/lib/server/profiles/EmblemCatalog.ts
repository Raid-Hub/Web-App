import { TRPCError } from "@trpc/server"
import type { BungieClientProtocol } from "bungie-net-core"
import { getDestinyEntityDefinition } from "bungie-net-core/endpoints/Destiny2"

/** Answers whether a hash is a real emblem item, using Bungie's single-definition endpoint because the full manifest is not available on the server. */
export class EmblemCatalog {
    static readonly EMBLEM_ITEM_TYPE = 14

    constructor(private readonly bungie: BungieClientProtocol) {}

    async assertEmblem(hash: number) {
        const item = await getDestinyEntityDefinition(this.bungie, {
            entityType: "DestinyInventoryItemDefinition",
            hashIdentifier: hash
        })
            .then(res => res.Response as { itemType?: number } | undefined)
            .catch((cause: unknown) => {
                throw new TRPCError({
                    code: "INTERNAL_SERVER_ERROR",
                    message: "Bungie could not confirm this emblem. Try again shortly.",
                    cause
                })
            })

        // Bungie answers an unknown hash with a success envelope that has no Response.
        if (item?.itemType !== EmblemCatalog.EMBLEM_ITEM_TYPE) {
            throw new TRPCError({ code: "BAD_REQUEST", message: "That item is not an emblem." })
        }
    }
}
