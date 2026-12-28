"use client"

import { type PGCRReportStatus } from "@prisma/client"
import { FileWarning, Search } from "lucide-react"
import { useState } from "react"
import { ReportList } from "~/components/admin/reporting/report-list"
import { ReportPanel } from "~/components/admin/reporting/report-panel"
import { ReportingTabs } from "~/components/admin/reporting/reporting-tabs"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { useLocalStorage } from "~/hooks/util/useLocalStorage"
import adminReporting from "~/messages/en/admin-reporting.json"
import { Input } from "~/shad/input"
import { PageHeader } from "~/shad/page-header"
import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectTrigger,
    SelectValue
} from "~/shad/select"

const defaultSort: {
    key: "createdAt" | "closedAt"
    order: "asc" | "desc"
} = {
    key: "createdAt",
    order: "asc"
}

export function ReportingDashboard() {
    const { t } = useTranslations("admin-reporting", adminReporting)
    const [selectedReportId, setSelectedReportId] = useState<number | null>(null)
    const [selectedInstanceId, setSelectedInstanceId] = useState<string | null>(null)
    const [activeTab, setActiveTab] = useLocalStorage<"all" | PGCRReportStatus>(
        "admin-report-filter",
        "all"
    )
    const [searchQuery, setSearchQuery] = useState("")
    const [sortBy, setSortBy] = useLocalStorage("admin-report-sort", defaultSort)

    const handleValueChange = (value: string) => {
        switch (value) {
            case "newest":
                setSortBy({ key: "createdAt", order: "desc" })
                break
            case "oldest":
                setSortBy({ key: "createdAt", order: "asc" })
                break
            case "recentlyclosed":
                setSortBy({ key: "closedAt", order: "desc" })
        }
    }

    const handleViewReport = (reportId: number, instanceId: string) => {
        setSelectedReportId(reportId)
        setSelectedInstanceId(instanceId)
    }

    return (
        <div className="flex h-full w-full flex-1 flex-col">
            <PageHeader
                label={t("pageLabel")}
                title={t("pageTitle")}
                description={t("pageDescription")}
            />
            <div className="flex min-h-0 max-w-full flex-1 flex-col flex-wrap gap-2 md:flex-row">
                <div className="border-line bg-panel flex max-h-full max-w-full flex-col overflow-hidden rounded-lg border md:flex-1 md:basis-64">
                    <ReportingTabs
                        activeTab={activeTab}
                        onTabChange={v => setActiveTab(v as "all" | PGCRReportStatus)}
                    />

                    <div className="flex min-h-0 flex-1 flex-col">
                        <div className="3xl:flex-row mb-3 flex flex-col gap-2 p-3">
                            <div className="relative flex-1">
                                <Search className="text-subtle absolute top-2.5 left-2.5 size-4" />
                                <Input
                                    placeholder={t("searchPlaceholder")}
                                    className="pl-8"
                                    value={searchQuery}
                                    onChange={e => setSearchQuery(e.target.value)}
                                />
                            </div>
                            <Select onValueChange={handleValueChange} defaultValue="newest">
                                <SelectTrigger className="w-[180px]">
                                    <SelectValue placeholder={t("sortPlaceholder")} />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectGroup>
                                        <SelectItem value="newest">{t("sortNewest")}</SelectItem>
                                        <SelectItem value="oldest">{t("sortOldest")}</SelectItem>
                                        <SelectItem value="recentlyclosed">
                                            {t("sortRecentlyClosed")}
                                        </SelectItem>
                                    </SelectGroup>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="min-h-0 flex-1 overflow-y-auto">
                            <ReportList
                                sort={sortBy.key}
                                sortOrder={sortBy.order}
                                activeTab={activeTab}
                                searchQuery={searchQuery}
                                selectedReportId={selectedReportId}
                                onSelectReport={handleViewReport}
                            />
                        </div>
                    </div>
                </div>

                <div className="border-line bg-panel flex max-h-full min-h-0 max-w-full flex-1 overflow-hidden rounded-lg border md:min-w-120 md:flex-3 lg:flex-4 xl:flex-5">
                    {selectedReportId && selectedInstanceId ? (
                        <ReportPanel reportId={selectedReportId} instanceId={selectedInstanceId} />
                    ) : (
                        <div className="flex-1 self-center px-4 py-8 text-center">
                            <FileWarning className="text-subtle mx-auto mb-2 size-6" />
                            <h3 className="mb-1 text-lg font-semibold">
                                {t("noReportSelectedTitle")}
                            </h3>
                            <p className="text-muted-foreground mx-auto max-w-md text-sm">
                                {t("noReportSelectedBody")}
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}
