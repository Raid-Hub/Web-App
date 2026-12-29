"use client"

import { ArrowLeft, CheckCircle, Clock, MapPin, TriangleAlert, XCircle } from "lucide-react"
import { useRouter } from "next/navigation"
import { TaxiIcon } from "~/components/TaxiBadge"
import { useLocale } from "~/components/providers/LocaleManager"
import { useRaidHubManifest } from "~/components/providers/RaidHubManifestManager"
import { useFormatLocale, useTranslations } from "~/components/providers/SiteLanguageProvider"
import { usePGCRContext } from "~/hooks/pgcr/ClientStateManager"
import { useRaidNames } from "~/hooks/useRaidNames"
import { useCanGoBack } from "~/hooks/util/useCanGoBack"
import { getPgcrDisplayTitle } from "~/lib/pgcr/formatting"
import { isExcludedTaxiPlayer, teamPlayers } from "~/lib/pgcr/roster"
import { formatTimeRangeParts } from "~/lib/pgcr/time-range-title"
import { secondsToHMS } from "~/lib/presentation/formatting"
import { cn } from "~/lib/tw"
import header from "~/messages/en/pgcr-header.json"
import { Badge } from "~/shad/badge"
import { Button } from "~/shad/button"
import { CardArt } from "~/shad/card"
import { PageHeader } from "~/shad/page-header"
import { CloudflareActivitySplash } from "../CloudflareImage"
import { HoverNote } from "./hover-note"
import { PGCRDate } from "./pgcr-date"
import { PGCRFeats } from "./pgcr-feats"
import { PGCRMenu } from "./pgcr-menu"
import { PGCRTags } from "./pgcr-tags"

const StatusIcon = ({
    note,
    className,
    children
}: {
    note: string
    className: string
    children: React.ReactNode
}) => (
    <HoverNote
        className={`inline-flex size-7 items-center justify-center rounded-full ${className}`}
        note={note}>
        {children}
    </HoverNote>
)

export const PGCRHeader = () => {
    const router = useRouter()
    const canGoBack = useCanGoBack()
    const formatLocale = useFormatLocale()
    const { data } = usePGCRContext()
    const { getVersionString } = useRaidHubManifest()
    const raidNames = useRaidNames()
    const { locale } = useLocale()
    const { t } = useTranslations("pgcr-header", header)
    const startDate = new Date(data.dateStarted)
    const endDate = new Date(data.dateCompleted)
    const completedCount = teamPlayers(data.players).reduce(
        (acc, player) => +player.completed + acc,
        0
    )

    return (
        <CardArt size="tall" scrim="side" className="h-auto min-h-40">
            <CloudflareActivitySplash
                activityId={data.activityId}
                versionId={data.versionId}
                alt=""
                fill
                sizes="1096px"
                className="object-cover object-[center_30%]"
            />
            {canGoBack && (
                <div className="absolute top-3 left-3 z-20">
                    <Button
                        variant="outline"
                        size="sm"
                        className="bg-background hover:bg-raise"
                        onClick={() => router.back()}>
                        <ArrowLeft />
                        {t("back")}
                    </Button>
                </div>
            )}
            <div className="absolute top-3 right-3 z-20">
                <PGCRMenu />
            </div>
            <div
                className={cn(
                    "relative z-10 flex min-h-40 flex-col justify-center p-4 pr-24 md:p-6 md:pr-24",
                    canGoBack && "pt-14 md:pt-14"
                )}>
                <PageHeader
                    size="hero"
                    className="mb-0"
                    label={<PGCRDate />}
                    title={
                        <span className="inline-flex flex-wrap items-center gap-x-3 gap-y-1">
                            {getPgcrDisplayTitle({
                                ...data.metadata,
                                activityName: raidNames.localize(data.metadata.activityName)
                            })}
                            {data.completed ? (
                                <StatusIcon
                                    note={t("status.cleared")}
                                    className="bg-status-success/30 text-status-success">
                                    <CheckCircle className="size-4" />
                                </StatusIcon>
                            ) : (
                                <StatusIcon
                                    note={t("status.notCleared")}
                                    className="bg-status-error/30 text-status-error">
                                    <XCircle className="size-4" />
                                </StatusIcon>
                            )}
                            {!data.fresh && (
                                <StatusIcon
                                    note={
                                        data.fresh === null
                                            ? t("status.checkpointUnknown")
                                            : t("status.checkpoint")
                                    }
                                    className={
                                        data.fresh === null
                                            ? "bg-status-uncertain/30 text-status-uncertain"
                                            : "bg-status-checkpoint/30 text-status-checkpoint"
                                    }>
                                    <MapPin className="size-4" />
                                </StatusIcon>
                            )}
                            {data.players.some(isExcludedTaxiPlayer) && (
                                <StatusIcon
                                    note={t("status.taxi")}
                                    className="bg-tag-yellow/20 text-tag-yellow">
                                    <TaxiIcon className="size-4" />
                                </StatusIcon>
                            )}
                            {data.isBlacklisted && (
                                <StatusIcon
                                    note={t("status.blacklisted")}
                                    className="bg-status-warning/20 text-status-warning">
                                    <TriangleAlert className="size-4" />
                                </StatusIcon>
                            )}
                        </span>
                    }
                    description={
                        <span className="flex flex-wrap items-center gap-x-3 gap-y-2">
                            {data.metadata.isRaid && (
                                <Badge variant="grey">
                                    {data.isContest
                                        ? t("badge.contest")
                                        : getVersionString(data.versionId)}
                                </Badge>
                            )}
                            {data.difficultyTier === "adventure" && (
                                <Badge variant="orange">{t("badge.adventure")}</Badge>
                            )}
                            <PGCRTags />
                            <PGCRFeats />
                            <HoverNote
                                className="text-foreground/80 inline-flex items-center gap-1.5 text-base tabular-nums"
                                note={t(
                                    "timeRange",
                                    formatTimeRangeParts(startDate, endDate, locale)
                                )}>
                                <Clock className="size-4" />
                                {secondsToHMS(data.duration, false, formatLocale)}
                            </HoverNote>
                            {(data.playerCount > 3 || !data.completed) && (
                                <HoverNote
                                    className="inline-flex"
                                    note={t("players.completed", {
                                        completed: completedCount,
                                        total: data.playerCount
                                    })}>
                                    <Badge variant="grey" className="tabular-nums">
                                        {t("players.badge", { count: data.playerCount })}
                                    </Badge>
                                </HoverNote>
                            )}
                        </span>
                    }
                />
            </div>
        </CardArt>
    )
}
