"use client"

import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import home from "~/messages/en/home.json"

export const HomeRaidsHeading = () => {
    const { t } = useTranslations("home", home)
    return (
        <h2
            id="home-raids"
            className="text-subtle mb-4 text-xs font-semibold tracking-wider uppercase">
            {t("raids.heading")}
        </h2>
    )
}
