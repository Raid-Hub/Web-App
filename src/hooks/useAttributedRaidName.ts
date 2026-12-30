import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { useActivityTagLabels } from "~/hooks/profile/useActivityTagLabels"
import { useActivityDisplayParts } from "~/hooks/useActivityDisplayParts"
import { formatActivityDisplayParts } from "~/lib/activity/display"
import profileTags from "~/messages/en/profile-tags.json"

export const useAttributedRaidName = (
    tag: {
        activityId: number
        playerCount: number
        fresh: boolean | null
        flawless: boolean | null
        versionId: number
        isContest: boolean
        completed: boolean
        skullHashes: readonly number[]
    },
    opts?: {
        includeFresh?: boolean
        excludeRaidName?: boolean
    }
): string | null => {
    const { t } = useTranslations("profile-tags", profileTags)
    const tagLabels = useActivityTagLabels()
    const parts = useActivityDisplayParts(tag, {
        includeFresh: opts?.includeFresh,
        excludeTitle: opts?.excludeRaidName,
        pantheonTitleStyle: "full"
    })

    if (!parts) {
        return null
    }

    return formatActivityDisplayParts(parts, {
        formatActivityVersion: (activity, version) => t("activityVersion", { activity, version }),
        formatTags: tags => tagLabels.labels(tags)
    })
}
