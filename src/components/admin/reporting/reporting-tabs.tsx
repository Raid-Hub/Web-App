import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import adminReporting from "~/messages/en/admin-reporting.json"
import { Tabs, TabsList, TabsTrigger } from "~/shad/tabs"

interface ReportingTabsProps {
    activeTab: string
    onTabChange: (value: string) => void
}

const tabs = [
    { value: "all", label: "tabAll" },
    { value: "PENDING", label: "tabPending" },
    { value: "ACCEPTED", label: "tabAccepted" },
    { value: "REJECTED", label: "tabRejected" }
] as const

export function ReportingTabs({ activeTab, onTabChange }: ReportingTabsProps) {
    const { t } = useTranslations("admin-reporting", adminReporting)
    return (
        <Tabs value={activeTab} onValueChange={onTabChange} className="w-full flex-0">
            <TabsList className="px-3 pt-3">
                {tabs.map(tab => (
                    <TabsTrigger key={tab.value} value={tab.value}>
                        {t(tab.label)}
                    </TabsTrigger>
                ))}
            </TabsList>
        </Tabs>
    )
}
