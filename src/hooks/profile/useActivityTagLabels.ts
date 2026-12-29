import { useMemo } from "react"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { ActivityTagLabels } from "~/lib/profile/ActivityTagLabels"
import profileTags from "~/messages/en/profile-tags.json"

export const useActivityTagLabels = () => {
    const { t, language } = useTranslations("profile-tags", profileTags)
    return useMemo(() => new ActivityTagLabels(key => t(key), language), [t, language])
}
