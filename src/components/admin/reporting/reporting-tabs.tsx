import { Tabs, TabsList, TabsTrigger } from "~/shad/tabs"

interface ReportingTabsProps {
    activeTab: string
    onTabChange: (value: string) => void
}

const tabs = [
    { value: "all", label: "All" },
    { value: "PENDING", label: "Pending" },
    { value: "ACCEPTED", label: "Accepted" },
    { value: "REJECTED", label: "Rejected" }
]

export function ReportingTabs({ activeTab, onTabChange }: ReportingTabsProps) {
    return (
        <Tabs value={activeTab} onValueChange={onTabChange} className="w-full flex-0">
            <TabsList className="px-3 pt-3">
                {tabs.map(tab => (
                    <TabsTrigger key={tab.value} value={tab.value}>
                        {tab.label}
                    </TabsTrigger>
                ))}
            </TabsList>
        </Tabs>
    )
}
