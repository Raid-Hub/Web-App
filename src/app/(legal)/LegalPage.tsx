"use client"

import { type ReactNode } from "react"
import { PageWrapper } from "~/components/PageWrapper"
import { PageHeader } from "~/shad/page-header"

export const LegalPage = (props: { title: string; effectiveDate: Date; children: ReactNode }) => {
    return (
        <PageWrapper>
            <PageHeader
                label="Legal"
                title={props.title}
                description={`Effective date: ${props.effectiveDate.toLocaleDateString("en-US", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                    timeZone: "America/New_York"
                })}`}
            />
            <section className="text-muted-foreground [&_a]:text-hyperlink [&_h2]:border-line [&_h2]:text-foreground [&_h3]:text-foreground [&_h4]:text-foreground max-w-3xl text-sm leading-relaxed [&_a]:underline [&_h2]:mt-8 [&_h2]:mb-3 [&_h2]:border-t [&_h2]:pt-4 [&_h2]:text-lg [&_h2]:font-semibold [&_h3]:mt-6 [&_h3]:mb-2 [&_h3]:text-base [&_h3]:font-semibold [&_h4]:mt-4 [&_h4]:mb-2 [&_h4]:text-sm [&_h4]:font-semibold [&_li]:mb-1 [&_ol]:mb-4 [&_ol]:list-[revert] [&_ol]:pl-5 [&_p]:mb-4 [&_ul]:mb-4 [&_ul]:list-disc [&_ul]:pl-5">
                {props.children}
            </section>
        </PageWrapper>
    )
}
