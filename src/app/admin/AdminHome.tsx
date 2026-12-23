"use client"

import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import admin from "~/messages/en/admin.json"
import { PageHeader } from "~/shad/page-header"

export const AdminHome = () => {
    const { t } = useTranslations("admin", admin)

    return (
        <PageHeader
            label={t("label")}
            title={t("dashboardTitle")}
            description={t("dashboardDescription")}
        />
    )
}
