import { useMemo } from "react"
import { useRaidHubManifest } from "~/components/providers/RaidHubManifestManager"
import { getPgcrTags } from "~/lib/pgcr/tags"
import { usePGCRContext } from "./ClientStateManager"

export const usePGCRTags = () => {
    const { data: activity, selectedFeats } = usePGCRContext()
    const { isChallengeMode, feats } = useRaidHubManifest()

    return useMemo(() => {
        if (!activity) return []

        return getPgcrTags(
            { ...activity, versionName: activity.metadata.versionName },
            isChallengeMode,
            feats.length > 0 && selectedFeats.length === feats.length
        )
    }, [activity, feats, selectedFeats, isChallengeMode])
}
