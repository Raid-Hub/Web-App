import { Clock } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { pgcrReportHeuristics, pgcrReportReasons } from "~/lib/reporting"
import { type InstancePlayerStanding } from "~/services/raidhub/types"
import { useRaidHubResolvePlayer } from "~/services/raidhub/useRaidHubResolvePlayer"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "~/shad/table"
import { type PGCRReportDetails } from "~/types/api"
import { bungieIconUrl, getBungieDisplayName } from "~/util/destiny"
import { ReportPanelItemBox } from "../report-panel-item-box"
import { ReportStatus } from "../report-status"

interface ReportDetailsTabProps {
    report: PGCRReportDetails
    players: readonly InstancePlayerStanding[]
}

export function ReportDetailsTab({ report, players }: ReportDetailsTabProps) {
    const { data: reporter, isSuccess } = useRaidHubResolvePlayer(
        report.reporter.destinyMembershipId
    )

    return (
        <div className="flex w-full flex-1 flex-col gap-4">
            <ReportPanelItemBox className="space-y-3" title="Report Information">
                <ReportInfoLine title="Instance Link">
                    <Link
                        href={`/pgcr/${report.instanceId}`}
                        target="_blank"
                        className="text-hyperlink text-sm">
                        {report.instanceId}
                    </Link>
                </ReportInfoLine>

                <ReportInfoLine title="Reporter">
                    <div className="flex items-center gap-2">
                        <Image
                            unoptimized
                            src={bungieIconUrl(reporter?.iconPath)}
                            alt="icon"
                            width={24}
                            height={24}
                            className="size-6 rounded-full"
                        />
                        <Link
                            href={`/profile/${report.reporter.destinyMembershipId}`}
                            target="_blank"
                            className="text-muted-foreground text-sm">
                            {isSuccess ? getBungieDisplayName(reporter) : "Unknown"}
                        </Link>
                    </div>
                </ReportInfoLine>

                <ReportInfoLine title="Reporter In Instance">
                    <p className="text-sm">{report.isReporterInInstance ? "Yes" : "No"}</p>
                </ReportInfoLine>

                <ReportInfoLine title="Categories">
                    <p className="text-sm">
                        {report.categories
                            .map(
                                (category: string) =>
                                    pgcrReportReasons.find(r => r.id === category)?.label ??
                                    category
                            )
                            .join(", ")}
                    </p>
                </ReportInfoLine>

                {report.heuristics.length > 0 && (
                    <ReportInfoLine title="Heuristics">
                        <p className="text-sm">
                            {report.heuristics
                                .map(
                                    (heuristic: string) =>
                                        pgcrReportHeuristics.find(r => r.id === heuristic)?.label ??
                                        heuristic
                                )
                                .join(", ")}
                        </p>
                    </ReportInfoLine>
                )}

                <ReportInfoLine title="Players Reported">
                    <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
                        {report.players.map(membershipId => {
                            const info = players.find(
                                p => p.playerInfo.membershipId === membershipId
                            )?.playerInfo ?? { membershipId, iconPath: null }
                            const username = getBungieDisplayName(info)
                            return (
                                <li key={membershipId}>
                                    <Link
                                        href={`/profile/${info.membershipId}`}
                                        className="inline-flex items-center"
                                        target="_blank">
                                        <Image
                                            unoptimized
                                            src={bungieIconUrl(info.iconPath)}
                                            alt="icon"
                                            width={24}
                                            height={24}
                                            className="mr-2 size-4 rounded-full"
                                        />
                                        <span className="max-w-[30ch] truncate">{username}</span>
                                    </Link>
                                </li>
                            )
                        })}
                    </ul>
                </ReportInfoLine>

                <ReportInfoLine title="Provided Explanation">
                    <p className="text-sm text-wrap">{report.explanation}</p>
                </ReportInfoLine>
            </ReportPanelItemBox>

            <ReportPanelItemBox title="Status History" className="max-w-full">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Date</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>User</TableHead>
                            <TableHead>Notes</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {!!report.closedAt && ["ACCEPTED", "REJECTED"].includes(report.status) && (
                            <TableRow>
                                <TableCell>{report.closedAt.toLocaleString()}</TableCell>
                                <TableCell>
                                    <ReportStatus status={report.status} />
                                </TableCell>
                                <TableCell>{report.closedBy?.name ?? "System"}</TableCell>
                                <TableCell>
                                    Report {report.status === "ACCEPTED" ? "accepted" : "rejected"}
                                </TableCell>
                            </TableRow>
                        )}
                        <TableRow>
                            <TableCell>{report.createdAt.toLocaleString()}</TableCell>
                            <TableCell>
                                <span className="text-status-info inline-flex items-center gap-1 text-sm font-semibold">
                                    <Clock className="size-3" />
                                    Created
                                </span>
                            </TableCell>
                            <TableCell>{report.reporter.name}</TableCell>
                            <TableCell>Report created</TableCell>
                        </TableRow>
                    </TableBody>
                </Table>
            </ReportPanelItemBox>
        </div>
    )
}

interface ReportInfoLineProps {
    title: string
    children: React.ReactNode
}
const ReportInfoLine = ({ title, children }: ReportInfoLineProps) => {
    return (
        <div>
            <h3 className="text-subtle mb-1 text-xs font-semibold tracking-wider uppercase">
                {title}
            </h3>
            {children}
        </div>
    )
}
