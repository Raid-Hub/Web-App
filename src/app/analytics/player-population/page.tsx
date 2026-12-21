"use client"

import { useLocale } from "~/components/providers/LocaleManager"
import { useRaidHubPlayerPopulation } from "~/services/raidhub/useRaidHubPlayerPopulation"
import { toMediumDateString } from "~/util/presentation/dates"
import { PopulationGraph } from "./PopulationGraph"

export default function Page() {
    const { locale } = useLocale()
    const query = useRaidHubPlayerPopulation()

    const now = new Date()
    const yesterday = new Date(now)
    yesterday.setDate(now.getDate() - 1)

    return (
        <div>
            <h1 style={{ marginBottom: "0.2rem" }}>Hourly Player Population</h1>
            <div style={{ marginBottom: "1.25rem" }}>
                <i>
                    {toMediumDateString(yesterday, locale)}
                    {" - "}
                    {toMediumDateString(now, locale)}
                </i>
            </div>
            {query.isSuccess && <PopulationGraph data={query.data} />}
        </div>
    )
}
