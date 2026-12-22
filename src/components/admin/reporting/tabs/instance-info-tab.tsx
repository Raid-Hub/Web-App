import { Check, X } from "lucide-react"
import Link from "next/link"
import { useRaidHubManifest } from "~/components/providers/RaidHubManifestManager"
import { secondsToHMS } from "~/lib/presentation/formatting"
import { cn } from "~/lib/tw"
import { type RaidHubInstanceStandingResponse } from "~/services/raidhub/types"
import { ReportPanelItemBox } from "../report-panel-item-box"
import { InstanceFlagArea } from "./instance-flag-area"
import { PlayerBox } from "./player-box"

interface InstanceInfoTabProps {
    standing: RaidHubInstanceStandingResponse
}

export function InstanceInfoTab({ standing }: InstanceInfoTabProps) {
    const { getDefinitionFromHash } = useRaidHubManifest()
    const defs = getDefinitionFromHash(standing.instanceDetails.hash)

    return (
        <div className="flex flex-1 flex-col gap-4">
            <div className="flex flex-wrap gap-4">
                <ReportPanelItemBox className="min-w-72" title="Instance Details">
                    <div className="space-y-2 text-sm">
                        <div className="flex justify-start gap-2">
                            <span className="text-muted-foreground">Instance ID:</span>
                            <Link
                                className="text-hyperlink"
                                href={`/pgcr/${standing.instanceDetails.instanceId}`}
                                target="_blank">
                                {standing.instanceDetails.instanceId}
                            </Link>
                        </div>
                        <div className="flex justify-start gap-2">
                            <span className="text-muted-foreground">Date:</span>
                            <span>
                                {new Date(standing.instanceDetails.dateStarted).toLocaleString()}
                            </span>
                        </div>
                        <div className="flex justify-start gap-2">
                            <span className="text-muted-foreground">Activity:</span>
                            <span>
                                {defs?.activity?.name ?? "Unknown"}:{" "}
                                {defs?.version?.name ?? "Unknown"}
                                {", "}
                                {standing.instanceDetails.fresh ? "Fresh" : "Checkpoint"}
                            </span>
                            {standing.instanceDetails.completed ? (
                                <Check className="text-status-success size-4" />
                            ) : (
                                <X className="text-status-error size-4" />
                            )}
                        </div>
                        <div className="flex justify-start gap-2">
                            <span className="text-muted-foreground">Players:</span>
                            <span>{standing.instanceDetails.playerCount}</span>
                        </div>
                        <div className="flex justify-start gap-2">
                            <span className="text-muted-foreground">Duration:</span>
                            <span>{secondsToHMS(standing.instanceDetails.duration, false)}</span>
                        </div>
                    </div>
                </ReportPanelItemBox>

                <ReportPanelItemBox className="min-w-80" title="Instance Flags">
                    {standing.flags.length > 0 ? (
                        <div className="space-y-2">
                            {standing.flags.map((flag, idx) => (
                                <InstanceFlagArea key={idx} {...flag} />
                            ))}
                        </div>
                    ) : (
                        <p className="text-muted-foreground text-sm">
                            No flags detected for this instance
                        </p>
                    )}
                </ReportPanelItemBox>

                <ReportPanelItemBox
                    className="min-w-56 space-y-1 text-sm"
                    title="Blacklist Information">
                    <div className="flex justify-start gap-2">
                        <span className="text-muted-foreground">Blacklist Status:</span>
                        <span
                            className={cn(
                                "font-semibold",
                                standing.blacklist ? "text-status-error" : "text-status-success"
                            )}>
                            {standing.blacklist ? "Blacklisted" : "Not Blacklisted"}
                        </span>
                    </div>
                    {standing.blacklist && (
                        <>
                            <div className="flex justify-start gap-2">
                                <span className="text-muted-foreground">Report Source:</span>
                                <span className="flex-1">{standing.blacklist.reportSource}</span>
                            </div>
                            {standing.blacklist.cheatCheckVersion && (
                                <div className="flex justify-start gap-2">
                                    <span className="text-muted-foreground">
                                        CheatCheck Version:
                                    </span>
                                    <span className="flex-1">
                                        {standing.blacklist.cheatCheckVersion}
                                    </span>
                                </div>
                            )}
                            <div className="flex justify-start gap-2">
                                <span className="text-muted-foreground">Blacklist Reason:</span>
                                <span className="flex-1">{standing.blacklist.reason}</span>
                            </div>
                            <div className="flex justify-start gap-2">
                                <span className="text-muted-foreground">Date:</span>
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
