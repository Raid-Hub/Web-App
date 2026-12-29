import { Check, X } from "lucide-react"
import Link from "next/link"
import { useRaidHubManifest } from "~/components/providers/RaidHubManifestManager"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { secondsToHMS } from "~/lib/presentation/formatting"
import { cn } from "~/lib/tw"
import adminReporting from "~/messages/en/admin-reporting.json"
import { type RaidHubInstanceStandingResponse } from "~/services/raidhub/types"
import { ReportPanelItemBox } from "../report-panel-item-box"
import { InstanceFlagArea } from "./instance-flag-area"
import { PlayerBox } from "./player-box"

interface InstanceInfoTabProps {
    standing: RaidHubInstanceStandingResponse
}

export function InstanceInfoTab({ standing }: InstanceInfoTabProps) {
    const { t } = useTranslations("admin-reporting", adminReporting)
    const { getDefinitionFromHash } = useRaidHubManifest()
    const defs = getDefinitionFromHash(standing.instanceDetails.hash)
    const metadata = (
        standing.instanceDetails as typeof standing.instanceDetails & {
            metadata?: {
                activityName: string
                versionName: string
                isRaid: boolean
            }
        }
    ).metadata
    const isRaid = metadata?.isRaid ?? defs?.activity?.isRaid

    return (
        <div className="flex flex-1 flex-col gap-4">
            <div className="flex flex-wrap gap-4">
                <ReportPanelItemBox className="min-w-72" title={t("instanceDetails")}>
                    <div className="space-y-2 text-sm">
                        <div className="flex justify-start gap-2">
                            <span className="text-muted-foreground">{t("labelInstanceId")}</span>
                            <Link
                                className="text-hyperlink"
                                href={`/pgcr/${standing.instanceDetails.instanceId}`}
                                target="_blank">
                                {standing.instanceDetails.instanceId}
                            </Link>
                        </div>
                        <div className="flex justify-start gap-2">
                            <span className="text-muted-foreground">{t("labelDate")}</span>
                            <span>
                                {new Date(standing.instanceDetails.dateStarted).toLocaleString()}
                            </span>
                        </div>
                        <div className="flex justify-start gap-2">
                            <span className="text-muted-foreground">{t("labelActivity")}</span>
                            <span>
                                {t("activitySummary", {
                                    activity:
                                        metadata?.activityName ??
                                        defs?.activity?.name ??
                                        t("unknown"),
                                    version:
                                        metadata?.versionName ??
                                        defs?.version?.name ??
                                        t("unknown"),
                                    mode: t(standing.instanceDetails.fresh ? "fresh" : "checkpoint")
                                })}
                            </span>
                            {standing.instanceDetails.completed ? (
                                <Check className="text-status-success size-4" />
                            ) : (
                                <X className="text-status-error size-4" />
                            )}
                        </div>
                        <div className="flex justify-start gap-2">
                            <span className="text-muted-foreground">{t("labelIsRaid")}</span>
                            <span>
                                {isRaid === undefined ? t("unknown") : t(isRaid ? "yes" : "no")}
                            </span>
                        </div>
                        <div className="flex justify-start gap-2">
                            <span className="text-muted-foreground">{t("labelPlayers")}</span>
                            <span>{standing.instanceDetails.playerCount}</span>
                        </div>
                        <div className="flex justify-start gap-2">
                            <span className="text-muted-foreground">{t("labelDuration")}</span>
                            <span>{secondsToHMS(standing.instanceDetails.duration, false)}</span>
                        </div>
                    </div>
                </ReportPanelItemBox>

                <ReportPanelItemBox className="min-w-80" title={t("instanceFlags")}>
                    {standing.flags.length > 0 ? (
                        <div className="space-y-2">
                            {standing.flags.map((flag, idx) => (
                                <InstanceFlagArea key={idx} {...flag} />
                            ))}
                        </div>
                    ) : (
                        <p className="text-muted-foreground text-sm">{t("noInstanceFlags")}</p>
                    )}
                </ReportPanelItemBox>

                <ReportPanelItemBox
                    className="min-w-56 space-y-1 text-sm"
                    title={t("blacklistInformation")}>
                    <div className="flex justify-start gap-2">
                        <span className="text-muted-foreground">{t("labelBlacklistStatus")}</span>
                        <span
                            className={cn(
                                "font-semibold",
                                standing.blacklist ? "text-status-error" : "text-status-success"
                            )}>
                            {t(standing.blacklist ? "blacklisted" : "notBlacklisted")}
                        </span>
                    </div>
                    {standing.blacklist && (
                        <>
                            <div className="flex justify-start gap-2">
                                <span className="text-muted-foreground">
                                    {t("labelReportSource")}
                                </span>
                                <span className="flex-1">{standing.blacklist.reportSource}</span>
                            </div>
                            {standing.blacklist.cheatCheckVersion && (
                                <div className="flex justify-start gap-2">
                                    <span className="text-muted-foreground">
                                        {t("labelCheatCheckVersion")}
                                    </span>
                                    <span className="flex-1">
                                        {standing.blacklist.cheatCheckVersion}
                                    </span>
                                </div>
                            )}
                            <div className="flex justify-start gap-2">
                                <span className="text-muted-foreground">
                                    {t("labelBlacklistReason")}
                                </span>
                                <span className="flex-1">{standing.blacklist.reason}</span>
                            </div>
                            <div className="flex justify-start gap-2">
                                <span className="text-muted-foreground">{t("labelDate")}</span>
                                <span className="flex-1">
                                    {new Date(standing.blacklist.createdAt).toLocaleString()}
                                </span>
                            </div>
                        </>
                    )}
                </ReportPanelItemBox>
            </div>

            {standing.players.map(player => (
                <PlayerBox
                    key={player.playerInfo.membershipId + standing.instanceDetails.instanceId}
                    player={player}
                    instanceId={standing.instanceDetails.instanceId}
                />
            ))}
        </div>
    )
}
