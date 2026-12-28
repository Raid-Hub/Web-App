"use client"

import { type ReactNode } from "react"
import { PageWrapper } from "~/components/PageWrapper"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { toCustomDateString } from "~/lib/presentation/dates"
import legal from "~/messages/en/legal.json"
import { PageHeader } from "~/shad/page-header"

export const LegalPage = (props: { title: string; effectiveDate: Date; children: ReactNode }) => {
    const { t, language } = useTranslations("legal", legal)
    const dateLocale = language === "en" ? "en-US" : language
    return (
        <PageWrapper>
            <PageHeader
                label={t("label")}
                title={props.title}
                description={t("effectiveDate", {
                    date: toCustomDateString(props.effectiveDate, dateLocale, "America/New_York")
                })}
            />
            {language !== "en" && (
                <p
                    role="note"
                    className="border-line text-muted-foreground mb-6 max-w-3xl rounded-md border p-3 text-sm">
                    {t("translationNotice")}
                </p>
            )}
            <section className="text-muted-foreground [&_a]:text-hyperlink [&_h2]:border-line [&_h2]:text-foreground [&_h3]:text-foreground [&_h4]:text-foreground max-w-3xl text-sm leading-relaxed [&_a]:underline [&_h2]:mt-8 [&_h2]:mb-3 [&_h2]:border-t [&_h2]:pt-4 [&_h2]:text-lg [&_h2]:font-semibold [&_h3]:mt-6 [&_h3]:mb-2 [&_h3]:text-base [&_h3]:font-semibold [&_h4]:mt-4 [&_h4]:mb-2 [&_h4]:text-sm [&_h4]:font-semibold [&_li]:mb-1 [&_ol]:mb-4 [&_ol]:list-[revert] [&_ol]:pl-5 [&_p]:mb-4 [&_ul]:mb-4 [&_ul]:list-disc [&_ul]:pl-5">
                {props.children}
            </section>
        </PageWrapper>
    )
}
