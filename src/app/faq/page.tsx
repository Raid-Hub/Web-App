import { PageWrapper } from "~/components/PageWrapper"
import { faqs } from "~/components/faq/faqs"
import { baseMetadata } from "~/lib/metadata"
import { PageHeader } from "~/shad/page-header"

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
            <PageHeader label="Help" title="FAQ" description={description} />
            <div className="divide-line border-line max-w-3xl divide-y border-y">
                {faqs.map((faq, index) => (
                    <section key={index} className="py-4">
                        <h2 className="mb-2 text-lg font-semibold">{faq.question}</h2>
                        <div className="text-muted-foreground space-y-2 text-sm leading-relaxed">
                            {faq.answer}
                        </div>
                    </section>
                ))}
            </div>
        </PageWrapper>
    )
}
