import { useMemo } from "react"
import { usePageProps } from "~/components/PageWrapper"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { RaidSeals } from "~/lib/profile/RaidSeals"
import { TriumphRecords } from "~/lib/profile/TriumphRecords"
import { type ProfileProps } from "~/lib/profile/types"
import profileSeals from "~/messages/en/profile-seals.json"
import { useProfileRecords } from "~/services/bungie/hooks"
import { useRaidHubSeals } from "~/services/raidhub/useRaidHubSeals"

/** The seals and their triumphs from RaidHub, in the language of the site. */
export const useSealCatalog = () => {
    const { language } = useTranslations("profile-seals", profileSeals)

    return useRaidHubSeals(language === "es" ? "es" : "en")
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
    const definitions = useSealCatalog().data?.seals
    const records = useTriumphRecords()

    return useMemo(() => {
        if (!records) return records
        return definitions && RaidSeals.evaluate(definitions, records)
    }, [definitions, records])
}
