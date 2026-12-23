"use client"

import { useMemo } from "react"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import banners from "~/messages/en/banners.json"
import { useRaidHubStatus } from "~/services/raidhub/useRaidHubStatus"
import {
    RaidHubAtlasBannerInner,
    RaidHubFloodgatesBannerInner,
    type AtlasState,
    type FloodgatesState
} from "./RaidHubStatusBannerContent"

export const RaidHubStatusBanner = () => {
    const { t } = useTranslations("banners", banners)
    const statusQuery = useRaidHubStatus()

    const atlasStatus = useMemo((): AtlasState => {
        if (statusQuery.isLoading) return { status: "loading" }
        if (statusQuery.isError) return { status: "error", reason: statusQuery.error.message }

        const atlas = statusQuery.data.AtlasPGCR

        switch (atlas.status) {
            case "Crawling":
                if (!atlas.medianSecondsBehindNow) {
                    return {
                        status: "error",
                        reason: t("raidhubStatus.invalidApiResponse")
                    }
                } else if (atlas.medianSecondsBehindNow < 100) {
                    return {
                        status: "ok",
                        lagSeconds: atlas.medianSecondsBehindNow
                    }
                } else {
                    return {
                        status: "warn",
                        lagSeconds: atlas.medianSecondsBehindNow,
                        lastCompletedDate: new Date(atlas.latestResolvedInstance.dateCompleted),
                        estimatedCatchupDate: atlas.estimatedCatchUpTimestamp
                            ? new Date(atlas.estimatedCatchUpTimestamp)
                            : null
                    }
                }
            case "Idle":
                return {
                    status: "paused",
                    lastCompletedDate: new Date(atlas.latestResolvedInstance.dateCompleted)
                }
            case "Offline":
                return {
                    status: "alert",
                    lastCompletedDate: new Date(atlas.latestResolvedInstance.dateCompleted),
                    reason: t("raidhubStatus.crawlerOffline")
                }
            default:
                return {
                    status: "error",
                    reason: t("raidhubStatus.unknownAtlasState")
                }
        }
    }, [statusQuery, t])

    const floodgatesStatus = useMemo((): FloodgatesState => {
        if (statusQuery.isLoading) return { status: "loading" }
        if (statusQuery.isError) return { status: "error", reason: statusQuery.error.message }

        const floodgates = statusQuery.data.FloodgatesPGCR

        switch (floodgates.status) {
            case "Empty":
            case "Live":
                return {
                    status: "ok"
                }
            case "Blocked":
                return {
                    status: "closed",
                    backlogSize: floodgates.backlog,
                    incomingRate: floodgates.incomingRate
                }
            case "Crawling":
                if (!floodgates.latestResolvedInstance) {
                    return {
                        status: "emptying",
                        backlogSize: floodgates.backlog,
                        resolveRate: floodgates.resolveRate,
                        incomingRate: floodgates.incomingRate,
                        estimatedCatchupDate: floodgates.estimatedBacklogEmptied
                            ? new Date(floodgates.estimatedBacklogEmptied)
                            : null
                    }
                } else {
                    return {
                        status: "emptying2",
                        backlogSize: floodgates.backlog,
                        incomingRate: floodgates.incomingRate,
                        resolveRate: floodgates.resolveRate,
                        estimatedCatchupDate: floodgates.estimatedBacklogEmptied
                            ? new Date(floodgates.estimatedBacklogEmptied)
                            : null,
                        currentLag:
                            (new Date(floodgates.latestResolvedInstance.dateResolved).getTime() -
                                new Date(
                                    floodgates.latestResolvedInstance.dateCompleted
                                ).getTime()) /
                            1000,
                        lastCompletedDate: new Date(floodgates.latestResolvedInstance.dateCompleted)
                    }
                }
            default:
                return {
                    status: "error",
                    reason: t("raidhubStatus.unknownFloodgatesState")
                }
        }
    }, [statusQuery, t])

    return (
        <div className="relative w-full">
            <RaidHubAtlasBannerInner {...atlasStatus} />
            {atlasStatus.status !== "error" && (
                <RaidHubFloodgatesBannerInner {...floodgatesStatus} />
            )}
        </div>
    )
}
