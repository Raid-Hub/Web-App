import { useMemo } from "react"
import { usePageProps } from "~/components/PageWrapper"
import { RaidSeals } from "~/lib/profile/RaidSeals"
import { TriumphRecords } from "~/lib/profile/TriumphRecords"
import { type ProfileProps } from "~/lib/profile/types"
import { useProfileRecords } from "~/services/bungie/hooks"
import { useRaidHubSeals } from "~/services/raidhub/useRaidHubSeals"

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
    const definitions = useRaidHubSeals().data
    const records = useTriumphRecords()

    return useMemo(() => {
        if (!records) return records
        return definitions && RaidSeals.evaluate(definitions, records)
    }, [definitions, records])
}
