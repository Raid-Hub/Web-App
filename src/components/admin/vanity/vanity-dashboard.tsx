"use client"

import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import admin from "~/messages/en/admin.json"
import { PageHeader } from "~/shad/page-header"
import { AddVanityForm } from "./add-vanity-form"
import { RemoveVanityForm } from "./remove-vanity-form"

export function VanityDashboard() {
    const { t } = useTranslations("admin", admin)

    return (
        <>
            <PageHeader
                label={t("label")}
                title={t("vanityTitle")}
                description={t("vanityDescription")}
            />
            <div className="grid items-start gap-6 lg:grid-cols-2">
                <AddVanityForm />
                <RemoveVanityForm />
            </div>
        </>
    )
}
