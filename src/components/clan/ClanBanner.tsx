"use client"

import { type ResolvedClanBanner } from "~/lib/storage/recentlyVisited"
import { ClanBannerSvg } from "./ClanBannerSvg"

export const ClanBannerComponent = (props: {
    id: string
    bannerData: ResolvedClanBanner
    sx: number
}) => {
    return <ClanBannerSvg id={props.id} bannerData={props.bannerData} sx={props.sx} />
}
