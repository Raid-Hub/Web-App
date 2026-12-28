import type { Collection } from "@discordjs/collection"
import { useMemo } from "react"
import { useRaidHubManifest } from "~/components/providers/RaidHubManifestManager"
import { RaidTags } from "~/lib/profile/RaidTags"
import { type RaidHubInstanceForPlayer } from "~/services/raidhub/types"

export const useRaidTagRules = () => {
    const { elevatedDifficulties } = useRaidHubManifest()
    return useMemo(() => new RaidTags(elevatedDifficulties), [elevatedDifficulties])
}

/** choices maps a tag category to the owner's chosen instance id for this raid. */
export const useRaidTags = (
    activities: Collection<string, RaidHubInstanceForPlayer>,
    choices?: Readonly<Record<string, string>>
) => {
    const rules = useRaidTagRules()
    return useMemo(
        () => rules.select(Array.from(activities.values()), choices),
        [rules, activities, choices]
    )
}
