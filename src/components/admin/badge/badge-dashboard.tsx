"use client"

import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import adminBadges from "~/messages/en/admin-badges.json"
import { PageHeader } from "~/shad/page-header"
import { AddBadgeForm } from "./add-badge-form"
import { BadgesDisplay } from "./badges-display"
import { CreateBadgeForm } from "./create-badge-form"
import { RemoveBadgeForm } from "./remove-badge-form"

export function BadgeDashboard() {
    const { t } = useTranslations("admin-badges", adminBadges)

    return (
        <>
            <PageHeader
                label={t("pageLabel")}
                title={t("dashboardTitle")}
                description={t("dashboardDescription")}
            />
            <div className="flex flex-col gap-8">
                <BadgesDisplay />
                <div className="grid items-start gap-6 lg:grid-cols-3">
                    <CreateBadgeForm />
                    <AddBadgeForm />
                    <RemoveBadgeForm />
                </div>
            </div>
        </>
    )
}
