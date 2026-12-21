import { AlertCircle, CheckCircle2, Clock } from "lucide-react"
import { cn } from "~/lib/tw"

interface ReportStatusProps {
    status: string
    className?: string
}

export function ReportStatus({ status, className }: ReportStatusProps) {
    const base = "inline-flex items-center gap-1 text-sm font-semibold"
    switch (status) {
        case "PENDING":
            return (
                <span className={cn(base, "text-status-warning", className)}>
                    <Clock className="size-3" /> Pending
                </span>
            )
        case "ACCEPTED":
            return (
                <span className={cn(base, "text-status-success", className)}>
                    <CheckCircle2 className="size-3" /> Accepted
                </span>
            )
        case "REJECTED":
            return (
                <span className={cn(base, "text-status-error", className)}>
                    <AlertCircle className="size-3" /> Rejected
                </span>
            )
        default:
            return <span className={cn(base, "text-muted-foreground", className)}>{status}</span>
    }
}
