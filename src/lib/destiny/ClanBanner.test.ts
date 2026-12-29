import { describe, expect, test } from "bun:test"
import { type ClanBanner, type ClanBannerSource } from "bungie-net-core/models"
import { resolveClanBanner } from "./ClanBanner"

describe("resolveClanBanner", () => {
    test("takes each path and color from the matching definition table", () => {
        const banner: ClanBanner = {
            decalId: 1,
            decalColorId: 2,
            decalBackgroundColorId: 3,
            gonfalonId: 4,
            gonfalonColorId: 5,
            gonfalonDetailId: 6,
            gonfalonDetailColorId: 7
        }
        const definitions: ClanBannerSource = {
            clanBannerDecals: {
                "1": { foregroundPath: "/foreground", backgroundPath: "/background" }
            },
            clanBannerDecalPrimaryColors: {
                "2": { red: 255, green: 128, blue: 0, alpha: 255 }
            },
            clanBannerDecalSecondaryColors: {
                "3": { red: 0, green: 128, blue: 255, alpha: 255 }
            },
            clanBannerGonfalons: { "4": "/gonfalcon" },
            clanBannerGonfalonColors: {
                "5": { red: 255, green: 255, blue: 255, alpha: 255 }
            },
            clanBannerGonfalonDetails: { "6": "/detail" },
            clanBannerGonfalonDetailColors: {
                "7": { red: 0, green: 0, blue: 0, alpha: 255 }
            },
            clanBannerDecalsSquare: {},
            clanBannerGonfalonDetailsSquare: {}
        }

        expect(resolveClanBanner(banner, definitions)).toEqual({
            decalPrimary: { path: "/foreground", color: "#ff8000ff" },
            decalSecondary: { path: "/background", color: "#0080ffff" },
            decalTop: { path: "/detail", color: "#000000ff" },
            gonfalcons: { path: "/gonfalcon", color: "#ffffffff" }
        })
    })
})
