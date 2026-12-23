"use client"

import { useLocale } from "~/components/providers/LocaleManager"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { toMediumDateString } from "~/lib/presentation/dates"
import population from "~/messages/en/analytics-population.json"
import analytics from "~/messages/en/analytics.json"
import { useRaidHubPlayerPopulation } from "~/services/raidhub/useRaidHubPlayerPopulation"
import { Card } from "~/shad/card"
import { PageHeader } from "~/shad/page-header"
import { PopulationGraph } from "./PopulationGraph"

export default function Page() {
    const { locale } = useLocale()
    const { t: tAnalytics } = useTranslations("analytics", analytics)
    const { t } = useTranslations("analytics-population", population)
    const query = useRaidHubPlayerPopulation()

    const now = new Date()
    const yesterday = new Date(now)
    yesterday.setDate(now.getDate() - 1)

    return (
        <div>
            <PageHeader
                label={tAnalytics("label")}
                title={t("title")}
                description={`${toMediumDateString(yesterday, locale)} - ${toMediumDateString(now, locale)}`}
            />
            {query.isSuccess && (
                <Card className="p-4">
                    <PopulationGraph data={query.data} />
                </Card>
            )}
        </div>
    )
}
