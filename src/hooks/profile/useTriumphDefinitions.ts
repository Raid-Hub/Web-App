import { useQuery } from "@tanstack/react-query"
import { getDestinyManifest } from "bungie-net-core/endpoints/Destiny2"
import { getDestinyManifestComponent } from "bungie-net-core/manifest"
import { useLocale } from "~/components/providers/LocaleManager"
import { useBungieClient } from "~/components/providers/session/BungieClientProvider"
import { TriumphDefinitions } from "~/lib/profile/TriumphDefinitions"
import { useRaidHubSeals } from "~/services/raidhub/useRaidHubSeals"

/** Bungie's text for every seal triumph. Fetched when a seal is first opened, then kept. */
export const useTriumphDefinitions = () => {
    const client = useBungieClient()
    const { manifestLanguage } = useLocale()
    const seals = useRaidHubSeals().data

    return useQuery({
        queryKey: ["bungie", "triumph-definitions", manifestLanguage],
        queryFn: async () => {
            const destinyManifest = (await getDestinyManifest(client)).Response
            const [records, objectives] = await Promise.all([
                getDestinyManifestComponent(client, {
                    destinyManifest,
                    tableName: "DestinyRecordDefinition",
                    language: manifestLanguage
                }),
                getDestinyManifestComponent(client, {
                    destinyManifest,
                    tableName: "DestinyObjectiveDefinition",
                    language: manifestLanguage
                })
            ])

            return TriumphDefinitions.from(
                seals!.flatMap(seal => [...seal.triumphs, ...seal.otherTriumphs]),
                records,
                objectives
            )
        },
        enabled: !!seals,
        staleTime: Infinity
    })
}
