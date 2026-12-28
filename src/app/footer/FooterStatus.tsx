"use client"

import { useCrawlerStatus } from "~/components/overlays/useCrawlerStatus"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { cn } from "~/lib/tw"
import footer from "~/messages/en/footer.json"

type TrackingStatus = "ok" | "delayed" | "stopped" | "unknown"

const dotColors: Record<TrackingStatus, string> = {
    ok: "bg-status-success",
    delayed: "bg-status-warning",
    stopped: "bg-status-error",
    unknown: "bg-subtle"
}

const getTrackingStatus = ({
    atlasStatus,
    floodgatesStatus
}: ReturnType<typeof useCrawlerStatus>): TrackingStatus | null => {
    if (atlasStatus.status === "loading") return null
    if (atlasStatus.status === "error") return "unknown"
    if (atlasStatus.status === "alert" || atlasStatus.status === "paused") return "stopped"
    if (atlasStatus.status === "warn" || floodgatesStatus.status !== "ok") return "delayed"

    return "ok"
}

export const FooterStatus = () => {
    const { t } = useTranslations("footer", footer)
    const trackingStatus = getTrackingStatus(useCrawlerStatus())

    return (
        <p className="text-muted-foreground flex min-h-5 items-center gap-2">
            {trackingStatus && (
                <>
                    <span
                        aria-hidden
                        className={cn("size-2 rounded-full", dotColors[trackingStatus])}
                    />
                    {t(`status.${trackingStatus}`)}
                </>
            )}
        </p>
    )
}
