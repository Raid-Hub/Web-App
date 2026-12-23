"use client"

import { useTranslations } from "~/components/providers/SiteLanguageProvider"

export const HomeRaidsHeading = () => {
    const { t } = useTranslations()
    return (
        <h2
            id="home-raids"
            className="text-subtle mb-4 text-xs font-semibold tracking-wider uppercase">
            {t("home.raids.heading")}
        </h2>
    )
}
