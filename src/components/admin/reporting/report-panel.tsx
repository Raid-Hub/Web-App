"use client"

import { ShieldAlert } from "lucide-react"
import { useState } from "react"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { trpc } from "~/lib/trpc"
import adminReporting from "~/messages/en/admin-reporting.json"
import { useReportedInstance } from "~/services/raidhub/useReportedInstance"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "~/shad/tabs"
import { ActionsTab } from "./tabs/actions-tab"
import { InstanceInfoTab } from "./tabs/instance-info-tab"
import { ReportDetailsTab } from "./tabs/report-details-tab"

interface ReportDetailsProps {
    reportId: number
    instanceId: string
}

export function ReportPanel({ reportId, instanceId }: ReportDetailsProps) {
    const { t } = useTranslations("admin-reporting", adminReporting)
    const [activeTab, setActiveTab] = useState("details")

    const {
        data: report,
        isLoading: isReportLoading,
        isError: isReportError,
        error: reportErrorData
    } = trpc.admin.reporting.details.useQuery({ reportId })
    const { data: standing, isLoading, isError, error } = useReportedInstance(instanceId)
    if (isReportLoading) {
        return (
            <div className="flex-1 self-center p-4 text-center">
                <p className="text-muted-foreground">{t("loadingReport")}</p>
            </div>
        )
    } else if (isLoading) {
        return (
            <div className="flex-1 self-center p-4 text-center">
                <p className="text-muted-foreground">{t("loadingInstance")}</p>
            </div>
        )
    } else if (isReportError) {
        return (
            <div className="flex-1 self-center p-4 text-center">
                <p className="text-destructive">
                    {t("reportError", { message: reportErrorData.message })}
                </p>
            </div>
        )
    } else if (isError) {
        return (
            <div className="flex-1 self-center p-4 text-center">
                <p className="text-destructive">
                    {t("instanceError", { message: (error as Error).message })}
                </p>
            </div>
        )
    }

    return (
        <div className="flex h-full max-w-full flex-1 flex-col">
            <div className="border-line flex grow-0 flex-row items-start justify-between border-b p-4">
                <div>
                    <h2 className="flex items-center gap-2 text-lg font-semibold">
                        <ShieldAlert className="text-raidhub size-5" />
                        {t("panelHeading", {
                            reportId: report.reportId,
                            instanceId: report.instanceId
                        })}
                    </h2>
                    <p className="text-muted-foreground text-sm">
                        {t("reportedOn", { date: report.createdAt.toLocaleDateString() })}
                    </p>
                </div>
            </div>

            <Tabs
                defaultValue="details"
                value={activeTab}
                onValueChange={setActiveTab}
                className="max-h-full min-h-0 gap-0">
                <TabsList className="px-4 pt-3">
                    <TabsTrigger value="details">{t("tabDetails")}</TabsTrigger>
                    <TabsTrigger value="instance">{t("tabInstance")}</TabsTrigger>
                    <TabsTrigger value="actions">{t("tabActions")}</TabsTrigger>
                </TabsList>

                <div className="min-h-0 flex-1 overflow-y-auto p-4">
                    <TabsContent value="details" className="mt-0 flex">
                        <ReportDetailsTab
                            key={report.reportId}
                            report={report}
                            players={standing.players}
                        />
                    </TabsContent>

                    <TabsContent value="instance" className="mt-0 flex">
                        <InstanceInfoTab key={report.reportId} standing={standing} />
                    </TabsContent>

                    <TabsContent value="actions" className="mt-0 flex">
                        <ActionsTab key={report.reportId} report={report} standing={standing} />
                    </TabsContent>
                </div>
            </Tabs>
        </div>
    )
}
