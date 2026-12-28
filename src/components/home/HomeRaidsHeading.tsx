"use client"

import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import home from "~/messages/en/home.json"
import { SectionHeading } from "./SectionHeading"

export const HomeRaidsHeading = () => {
    const { t } = useTranslations("home", home)
    return (
        <SectionHeading id="home-raids" className="mb-4">
            {t("raids.heading")}
        </SectionHeading>
    )
}
