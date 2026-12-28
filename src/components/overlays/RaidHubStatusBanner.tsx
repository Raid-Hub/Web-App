"use client"

import { RaidHubAtlasBannerInner, RaidHubFloodgatesBannerInner } from "./RaidHubStatusBannerContent"
import { useCrawlerStatus } from "./useCrawlerStatus"

export const RaidHubStatusBanner = () => {
    const { atlasStatus, floodgatesStatus } = useCrawlerStatus()

    return (
        <div className="relative w-full">
            <RaidHubAtlasBannerInner {...atlasStatus} />
            {atlasStatus.status !== "error" && (
                <RaidHubFloodgatesBannerInner {...floodgatesStatus} />
            )}
        </div>
    )
}
