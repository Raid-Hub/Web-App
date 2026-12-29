"use client"

import type { ClanBanner } from "bungie-net-core/models"
import { useClanBanner } from "~/services/bungie/hooks"
import { ClanBannerSvg } from "./ClanBannerSvg"

export const ClanBannerComponent = (props: { id: string; data: ClanBanner; sx: number }) => {
    const bannerData = useClanBanner(props.data)
    return <ClanBannerSvg id={props.id} bannerData={bannerData} sx={props.sx} />
}
