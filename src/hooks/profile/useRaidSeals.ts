import { useQuery } from "@tanstack/react-query"
import { useMemo } from "react"
import { usePageProps } from "~/components/PageWrapper"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { RaidSeals, type RaidSealDefinition } from "~/lib/profile/RaidSeals"
import { TriumphRecords } from "~/lib/profile/TriumphRecords"
import englishSeals from "~/lib/profile/seal-data/seals.en.json"
import { type ProfileProps } from "~/lib/profile/types"
import profileSeals from "~/messages/en/profile-seals.json"
import { useProfileRecords } from "~/services/bungie/hooks"

const useSealDefinitions = (): readonly RaidSealDefinition[] => {
    const { language } = useTranslations("profile-seals", profileSeals)
    const { data } = useQuery({
        queryKey: ["raid-seals", language],
        queryFn: async () =>
            (await import("~/lib/profile/seal-data/seals.es.json")).default as RaidSealDefinition[],
        enabled: language === "es",
        staleTime: Infinity
    })

    return (language === "es" ? data : undefined) ?? englishSeals
}

export const useTriumphRecords = () => {
    const { destinyMembershipId, destinyMembershipType, ready } = usePageProps<ProfileProps>()

    const { data } = useProfileRecords(
        { destinyMembershipId, membershipType: destinyMembershipType },
        { enabled: ready, staleTime: 1000 * 60 * 10 }
    )

    return useMemo(() => (data ? TriumphRecords.from(data) : undefined), [data])
}

/** Seals are undefined while loading and null when the player's triumphs are private. */
export const useRaidSeals = () => {
    const definitions = useSealDefinitions()
    const records = useTriumphRecords()

    return useMemo(
        () => records && RaidSeals.evaluate(definitions, records),
        [definitions, records]
    )
}
