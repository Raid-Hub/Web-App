import { PageWrapper } from "~/components/PageWrapper"
import { Faqs } from "~/components/faq/faqs"
import { baseMetadata } from "~/lib/metadata"

export const dynamic = "force-static"

const title = "FAQ"
const description = "Frequently Asked Questions about RaidHub."
export const metadata = {
    title,
    description,
    openGraph: {
        ...baseMetadata.openGraph,
        title,
        description
    },
    keywords: [...baseMetadata.keywords, "faq", "help", "questions", "frequently asked questions"]
}

export default function Page() {
    return (
        <PageWrapper>
            <Faqs />
        </PageWrapper>
    )
}
