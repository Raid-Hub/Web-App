"use client"

import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import faq from "~/messages/en/faq.json"

export const LeaderboardUpdateAnswer = () => {
    const { t } = useTranslations("faq", faq)
    return (
        <p suppressHydrationWarning>
            {t("leaderboardAnswer", {
                time: new Date(Date.UTC(2025, 0, 0, 10, 0, 0)).toLocaleTimeString(undefined, {
                    hour: "2-digit",
                    minute: "2-digit",
                    timeZoneName: "shortGeneric"
                })
            })}
        </p>
    )
}
