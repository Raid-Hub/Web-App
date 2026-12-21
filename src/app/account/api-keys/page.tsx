import { type Metadata } from "next"
import { Suspense } from "react"
import { PageWrapper } from "~/components/PageWrapper"
import { baseMetadata } from "~/lib/metadata"
import { Client } from "./Client"

export default function Page() {
    return (
        <PageWrapper>
            <Suspense>
                <Client />
            </Suspense>
        </PageWrapper>
    )
}

export const metadata: Metadata = {
    title: "API keys",
    openGraph: {
        ...baseMetadata.openGraph,
        title: "API keys"
    }
}
