import { AlertCircle, CheckCircle2, Clock } from "lucide-react"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { cn } from "~/lib/tw"
import adminReporting from "~/messages/en/admin-reporting.json"

interface ReportStatusProps {
    status: string
    className?: string
}

export function ReportStatus({ status, className }: ReportStatusProps) {
    const { t } = useTranslations("admin-reporting", adminReporting)
    const base = "inline-flex items-center gap-1 text-sm font-semibold"
    switch (status) {
        case "PENDING":
            return (
                <span className={cn(base, "text-status-warning", className)}>
                    <Clock className="size-3" /> {t("statusPending")}
                </span>
            )
        case "ACCEPTED":
            return (
                <span className={cn(base, "text-status-success", className)}>
                    <CheckCircle2 className="size-3" /> {t("statusAccepted")}
                </span>
            )
        case "REJECTED":
            return (
                <span className={cn(base, "text-status-error", className)}>
                    <AlertCircle className="size-3" /> {t("statusRejected")}
                </span>
            )
        default:
            return <span className={cn(base, "text-muted-foreground", className)}>{status}</span>
    }
}
