"use client"

import Link from "~/components/Link"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import auth from "~/messages/en/auth.json"
import { Button } from "~/shad/button"
import { PageHeader } from "~/shad/page-header"

export const Client = () => {
    const { t } = useTranslations("auth", auth)

    return (
        <PageHeader
            label={t("pageLabel")}
            title={t("errorTitle")}
            description={t("errorDescription")}
            actions={
                <Button variant="outline" size="sm" asChild>
                    <Link href="/auth/login">{t("errorBack")}</Link>
                </Button>
            }
        />
    )
}
