import type { DestinyProfileResponse } from "bungie-net-core/models/Destiny/Responses/DestinyProfileResponse"

type CollectiblesResponse = Pick<
    DestinyProfileResponse<[800]>,
    "profileCollectibles" | "characterCollectibles"
>

/** Reads which collectibles a player owns from Bungie's Collectibles component (800). */
export class UnlockedEmblems {
    /** Bit 1 of DestinyCollectibleState is set while the player has not acquired the collectible. */
    private static readonly NOT_ACQUIRED = 1

    static collectibleHashes(response: CollectiblesResponse) {
        const scopes = [
            response.profileCollectibles?.data?.collectibles,
            ...Object.values(response.characterCollectibles?.data ?? {}).map(
                character => character.collectibles
            )
        ]

        const unlocked = new Set<number>()
        for (const collectibles of scopes) {
            for (const [hash, { state }] of Object.entries(collectibles ?? {})) {
                if ((state & UnlockedEmblems.NOT_ACQUIRED) === 0) unlocked.add(Number(hash))
            }
        }
        return unlocked
    }
}
