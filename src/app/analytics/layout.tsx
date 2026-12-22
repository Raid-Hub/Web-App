import { type ReactNode } from "react"
import { PageWrapper } from "~/components/PageWrapper"
import { AnalyticsNav } from "./AnalyticsNav"

export default function Layout({ children }: { children: ReactNode }) {
    return (
        <PageWrapper className="mt-6">
            <AnalyticsNav />
            {children}
        </PageWrapper>
    )
}
