import { Clock } from "lucide-react"
import Image from "next/image"
import Link from "~/components/Link"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { bungieIconUrl, getBungieDisplayName } from "~/lib/destiny"
import { pgcrReportHeuristics, pgcrReportReasons } from "~/lib/reporting"
import adminReporting from "~/messages/en/admin-reporting.json"
import { type InstancePlayerStanding } from "~/services/raidhub/types"
import { useRaidHubResolvePlayer } from "~/services/raidhub/useRaidHubResolvePlayer"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "~/shad/table"
import { type PGCRReportDetails } from "~/types/api"
import { ReportPanelItemBox } from "../report-panel-item-box"
import { ReportStatus } from "../report-status"

interface ReportDetailsTabProps {
    report: PGCRReportDetails
    players: readonly InstancePlayerStanding[]
}

export function ReportDetailsTab({ report, players }: ReportDetailsTabProps) {
    const { t } = useTranslations("admin-reporting", adminReporting)
    const { data: reporter, isSuccess } = useRaidHubResolvePlayer(
        report.reporter.destinyMembershipId
    )

    return (
        <div className="flex w-full flex-1 flex-col gap-4">
            <ReportPanelItemBox className="space-y-3" title={t("reportInformation")}>
                <ReportInfoLine title={t("instanceLink")}>
                    <Link
                        href={`/pgcr/${report.instanceId}`}
                        target="_blank"
                        className="text-hyperlink text-sm">
                        {report.instanceId}
                    </Link>
                </ReportInfoLine>

                <ReportInfoLine title={t("reporter")}>
                    <div className="flex items-center gap-2">
                        <Image
                            unoptimized
                            src={bungieIconUrl(reporter?.iconPath)}
                            alt={t("iconAlt")}
                            width={24}
                            height={24}
                            className="size-6 rounded-full"
                        />
                        <Link
                            href={`/profile/${report.reporter.destinyMembershipId}`}
                            target="_blank"
                            className="text-muted-foreground text-sm">
                            {isSuccess ? getBungieDisplayName(reporter) : t("unknown")}
                        </Link>
                    </div>
                </ReportInfoLine>

                <ReportInfoLine title={t("reporterInInstance")}>
                    <p className="text-sm">{report.isReporterInInstance ? t("yes") : t("no")}</p>
                </ReportInfoLine>

                <ReportInfoLine title={t("categories")}>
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
                    <ReportInfoLine title={t("heuristics")}>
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

                <ReportInfoLine title={t("playersReported")}>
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
                                            alt={t("iconAlt")}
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

                <ReportInfoLine title={t("providedExplanation")}>
                    <p className="text-sm text-wrap">{report.explanation}</p>
                </ReportInfoLine>
            </ReportPanelItemBox>

            <ReportPanelItemBox title={t("statusHistory")} className="max-w-full">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>{t("headerDate")}</TableHead>
                            <TableHead>{t("headerStatus")}</TableHead>
                            <TableHead>{t("headerUser")}</TableHead>
                            <TableHead>{t("headerNotes")}</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {!!report.closedAt && ["ACCEPTED", "REJECTED"].includes(report.status) && (
                            <TableRow>
                                <TableCell>{report.closedAt.toLocaleString()}</TableCell>
                                <TableCell>
                                    <ReportStatus status={report.status} />
                                </TableCell>
                                <TableCell>{report.closedBy?.name ?? t("system")}</TableCell>
                                <TableCell>
                                    {t(
                                        report.status === "ACCEPTED"
                                            ? "noteAccepted"
                                            : "noteRejected"
                                    )}
                                </TableCell>
                            </TableRow>
                        )}
                        <TableRow>
                            <TableCell>{report.createdAt.toLocaleString()}</TableCell>
                            <TableCell>
                                <span className="text-status-info inline-flex items-center gap-1 text-sm font-semibold">
                                    <Clock className="size-3" />
                                    {t("statusCreated")}
                                </span>
                            </TableCell>
                            <TableCell>{report.reporter.name}</TableCell>
                            <TableCell>{t("noteCreated")}</TableCell>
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
