import { FileWarning, Flag, Pencil, User } from "lucide-react"
import { ReportStatus } from "~/components/admin/reporting/report-status"
import { useDebounce } from "~/hooks/util/useDebounce"
import { pgcrReportHeuristics, pgcrReportReasons } from "~/lib/reporting"
import { trpc } from "~/lib/trpc"
import { cn } from "~/lib/tw"
import { Alert } from "~/shad/alert"
import { getRelativeTime } from "~/util/presentation/pastDates"

interface ReportListProps {
    sort: "createdAt" | "closedAt"
    sortOrder: "asc" | "desc"
    activeTab: "all" | "PENDING" | "ACCEPTED" | "REJECTED"
    searchQuery: string
    selectedReportId: number | null
    onSelectReport: (reportId: number, instanceId: string) => void
}

export function ReportList({
    sort,
    sortOrder,
    activeTab,
    searchQuery,
    selectedReportId,
    onSelectReport
}: ReportListProps) {
    const [debouncedQuery] = useDebounce(searchQuery, 250)
    const {
        data: recentReports,
        isLoading,
        isError
    } = trpc.admin.reporting.recent.useQuery(
        {
            sort,
            sortOrder,
            status: activeTab === "all" ? null : activeTab,
            searchQuery: debouncedQuery.toLowerCase()
        },
        {
            keepPreviousData: true
        }
    )

    if (isLoading) {
        return <div className="p-4">Loading...</div>
    } else if (isError) {
        return (
            <div className="p-4">
                <Alert variant="alert" className="items-center">
                    <FileWarning className="size-4 shrink-0" />
                    <p>Failed to load reports. Please try again.</p>
                </Alert>
            </div>
        )
    }

    if (recentReports.length === 0) {
        return (
            <div className="text-muted-foreground py-4 text-center text-sm">
                <p>No reports match your criteria</p>
            </div>
        )
    }

    return (
        <div className="divide-line border-line divide-y overflow-y-auto border-t">
            {recentReports.map(report => (
                <div
                    key={report.reportId}
                    className={cn(
                        "cursor-pointer px-3 py-2 transition-colors",
                        selectedReportId === report.reportId ? "bg-muted" : "hover:bg-raidhub/5"
                    )}
                    onClick={() => onSelectReport(report.reportId, report.instanceId)}>
                    <div className="mb-1 flex items-start justify-between">
                        <div className="font-semibold">Report #{report.reportId}</div>
                        <ReportStatus status={report.status} />
                    </div>
                    <div className="text-muted-foreground mb-1 text-sm">
                        <span className="inline-flex items-center gap-1">
                            <Pencil className="mr-1 size-3" />{" "}
                            {report.categories
                                .map(c => pgcrReportReasons.find(r => r.id === c)?.label ?? c)
                                .join(", ")}
                        </span>
                    </div>
                    {report.heuristics.length > 0 && (
                        <div className="text-muted-foreground mb-1 text-sm">
                            <span className="inline-flex items-center gap-1">
                                <Flag className="mr-1 size-3" />{" "}
                                {report.heuristics
                                    .map(
                                        h => pgcrReportHeuristics.find(r => r.id === h)?.label ?? h
                                    )
                                    .join(", ")}
                            </span>
                        </div>
                    )}
                    <div className="text-muted-foreground mb-1 text-sm">
                        <span className="inline-flex items-center gap-1">
                            <User className="mr-1 size-3 shrink-0" /> {report.players.length}
                        </span>
                    </div>
                    <div className="text-subtle flex justify-between text-xs tabular-nums">
                        <span>Instance: #{report.instanceId}</span>
                        <span>{getRelativeTime(report.createdAt)}</span>
                    </div>
                </div>
            ))}
        </div>
    )
}
