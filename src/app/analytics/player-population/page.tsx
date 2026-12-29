"use client"

import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import population from "~/messages/en/analytics-population.json"
import analytics from "~/messages/en/analytics.json"
import { useRaidHubPlayerPopulation } from "~/services/raidhub/useRaidHubPlayerPopulation"
import { Card } from "~/shad/card"
import { PageHeader } from "~/shad/page-header"
import { RollingDateRange } from "../RollingDateRange"
import { PopulationGraph } from "./PopulationGraph"

export default function Page() {
    const { t: tAnalytics } = useTranslations("analytics", analytics)
    const { t } = useTranslations("analytics-population", population)
    const query = useRaidHubPlayerPopulation()

    return (
        <div>
            <PageHeader
                label={tAnalytics("label")}
                title={t("title")}
                description={<RollingDateRange days={1} />}
            />
            {query.isSuccess && (
                <Card className="p-4">
                    <PopulationGraph data={query.data} />
                </Card>
            )}
        </div>
    )
}
