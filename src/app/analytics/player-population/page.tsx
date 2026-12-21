"use client"

import { useLocale } from "~/components/providers/LocaleManager"
import { useRaidHubPlayerPopulation } from "~/services/raidhub/useRaidHubPlayerPopulation"
import { Card } from "~/shad/card"
import { PageHeader } from "~/shad/page-header"
import { PopulationGraph } from "./PopulationGraph"

export default function Page() {
    const { locale } = useLocale()
    const query = useRaidHubPlayerPopulation()

    const now = new Date()
    const yesterday = new Date(now)
    yesterday.setDate(now.getDate() - 1)

    return (
        <div>
            <PageHeader
                label="Analytics"
                title="Hourly Player Population"
                description={`${yesterday.toLocaleDateString(locale, {
                    dateStyle: "medium"
                })} - ${now.toLocaleDateString(locale, {
                    dateStyle: "medium"
                })}`}
            />
            {query.isSuccess && (
                <Card className="p-4">
                    <PopulationGraph data={query.data} />
                </Card>
            )}
        </div>
    )
}
