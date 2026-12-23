import { useMemo } from "react"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { RaidNames } from "~/lib/i18n/RaidNames"
import raids from "~/messages/en/raids.json"

export const useRaidNames = () => {
    const { t } = useTranslations("raids", raids)
    return useMemo(() => new RaidNames(key => t(key)), [t])
}
