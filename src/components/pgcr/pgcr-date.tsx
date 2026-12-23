"use client"

import { useLocale } from "~/components/providers/LocaleManager"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { usePGCRContext } from "~/hooks/pgcr/ClientStateManager"
import { formatTimeRangeParts } from "~/lib/pgcr/time-range-title"
import header from "~/messages/en/pgcr-header.json"

export const PGCRDate = () => {
    const { data } = usePGCRContext()
    const { locale } = useLocale()
    const { t } = useTranslations("pgcr-header", header)

    const startDate = new Date(data.dateStarted)
    const endDate = new Date(data.dateCompleted)

    const dateString = startDate.toLocaleDateString(locale, {
        year: "numeric",
        month: "long",
        day: "numeric"
    })

    return (
        <span title={t("timeRange", formatTimeRangeParts(startDate, endDate, locale))}>
            {dateString}
        </span>
    )
}
