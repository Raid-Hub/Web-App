import { type ClanBanner, type ClanBannerSource } from "bungie-net-core/models"
import { type ResolvedClanBanner } from "../storage/recentlyVisited"
import { RGBAToHex } from "./rgba"

export function resolveClanBanner(
    banner: ClanBanner,
    definitions: ClanBannerSource | undefined
): ResolvedClanBanner {
    const decal = definitions?.clanBannerDecals[String(banner.decalId)]
    const decalTopPath = definitions?.clanBannerGonfalonDetails[String(banner.gonfalonDetailId)]

    return {
        decalPrimary: {
            path: decal?.foregroundPath ?? "",
            color: RGBAToHex(
                definitions?.clanBannerDecalPrimaryColors[String(banner.decalColorId)] ?? null
            )
        },
        decalSecondary: {
            path: decal?.backgroundPath ?? "",
            color: RGBAToHex(
                definitions?.clanBannerDecalSecondaryColors[
                    String(banner.decalBackgroundColorId)
                ] ?? null
            )
        },
        decalTop: {
            path: decalTopPath ?? "",
            color: RGBAToHex(
                definitions?.clanBannerGonfalonDetailColors[String(banner.gonfalonDetailColorId)] ??
                    null
            )
        },
        gonfalcons: {
            path: definitions?.clanBannerGonfalons[String(banner.gonfalonId)] ?? "",
            color: RGBAToHex(
                definitions?.clanBannerGonfalonColors[String(banner.gonfalonColorId)] ?? null
            )
        }
    }
}
