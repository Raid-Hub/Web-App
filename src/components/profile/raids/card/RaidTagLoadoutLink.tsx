import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { type InstanceLoadout } from "~/lib/profile/InstanceLoadouts"
import profileRaids from "~/messages/en/profile-raids.json"
import { Badge } from "~/shad/badge"

/** A link out to the DIM loadout the owner attached to the run a tag points at; the URL has already been checked by ProfileDirectory. */
export function RaidTagLoadoutLink({ loadout }: { loadout: InstanceLoadout }) {
    const { t } = useTranslations("profile-raids", profileRaids)

    return (
        <Badge variant="splash" asChild>
            <a
                href={loadout.url}
                target="_blank"
                rel="noopener noreferrer"
                title={
                    loadout.note
                        ? t("loadout.titleNote", { note: loadout.note })
                        : t("loadout.titleOpen")
                }>
                {t("loadout.link")}
            </a>
        </Badge>
    )
}
