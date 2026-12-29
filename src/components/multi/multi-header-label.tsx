"use client"

import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import multi from "~/messages/en/multi.json"

export const MultiHeaderLabel = () => {
    const { t } = useTranslations("multi", multi)
    return <>{t("label")}</>
}
