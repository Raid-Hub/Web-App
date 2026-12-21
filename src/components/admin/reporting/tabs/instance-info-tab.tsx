import { Check, X } from "lucide-react"
import Link from "next/link"
import { useRaidHubManifest } from "~/components/providers/RaidHubManifestManager"
import { secondsToHMS } from "~/lib/presentation/formatting"
import { cn } from "~/lib/tw"
import { type RaidHubInstanceStandingResponse } from "~/services/raidhub/types"
import { Badge } from "~/shad/badge"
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
                            <span className="text-white/60">Instance ID:</span>
                            <Link
                                className="text-hyperlink"
                                href={`/pgcr/${standing.instanceDetails.instanceId}`}
                                target="_blank">
                                {standing.instanceDetails.instanceId}
                            </Link>
                        </div>
                        <div className="flex justify-start gap-2">
                            <span className="text-white/60">Date:</span>
                            <span>
                                {new Date(standing.instanceDetails.dateStarted).toLocaleString()}
                            </span>
                        </div>
                        <div className="flex justify-start gap-2">
                            <span className="text-white/60">Activity:</span>
                            <span>
                                {defs?.activity?.name ?? "Unknown"}:{" "}
                                {defs?.version?.name ?? "Unknown"}
                                {", "}
                                {standing.instanceDetails.fresh ? "Fresh" : "Checkpoint"}
                            </span>
                            {standing.instanceDetails.completed ? (
                                <Check className="size-4 text-green-400" />
                            ) : (
                                <X className="size-4 text-red-400" />
                            )}
                        </div>
                        <div className="flex justify-start gap-2">
                            <span className="text-white/60">Players:</span>
                            <span>{standing.instanceDetails.playerCount}</span>
                        </div>
                        <div className="flex justify-start gap-2">
                            <span className="text-white/60">Duration:</span>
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
                        <p className="text-sm text-white/60">No flags detected for this instance</p>
                    )}
                </ReportPanelItemBox>

                <ReportPanelItemBox
                    className="min-w-56 space-y-1 text-sm"
                    title="Blacklist Information">
                    <div className="flex justify-start gap-2">
                        <span className="text-white/60">Blacklist Status:</span>
                        <Badge
                            variant="outline"
                            className={cn(
                                "rounded-sm",
                                standing.blacklist
                                    ? "border-red-400/30 bg-red-900/20 text-red-400"
                                    : "border-green-400/30 bg-green-900/20 text-green-400"
                            )}>
                            {standing.blacklist ? "Blacklisted" : "Not Blacklisted"}
                        </Badge>
                    </div>
                    {standing.blacklist && (
                        <>
                            <div className="flex justify-start gap-2">
                                <span className="text-white/60">Report Source:</span>
                                <span className="flex-1">{standing.blacklist.reportSource}</span>
                            </div>
                            {standing.blacklist.cheatCheckVersion && (
                                <div className="flex justify-start gap-2">
                                    <span className="text-white/60">CheatCheck Version:</span>
                                    <span className="flex-1">
                                        {standing.blacklist.cheatCheckVersion}
                                    </span>
                                </div>
                            )}
                            <div className="flex justify-start gap-2">
                                <span className="text-white/60">Blacklist Reason:</span>
                                <span className="flex-1">{standing.blacklist.reason}</span>
                            </div>
                            <div className="flex justify-start gap-2">
                                <span className="text-white/60">Date:</span>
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
