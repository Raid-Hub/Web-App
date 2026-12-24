"use client"

import Link from "~/components/Link"
import { PageWrapper } from "~/components/PageWrapper"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import errors from "~/messages/en/errors.json"
import { Button } from "~/shad/button"
import { PageHeader } from "~/shad/page-header"

export default function NotFound() {
    const { t } = useTranslations("errors", errors)
    return (
        <PageWrapper>
            <PageHeader
                label="404"
                title={t("notFound.title")}
                description={t("notFound.description")}
                actions={
                    <Button variant="outline" size="sm" asChild>
                        <Link href="/">{t("notFound.home")}</Link>
                    </Button>
                }
            />
        </PageWrapper>
    )
}
