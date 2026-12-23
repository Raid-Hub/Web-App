import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { type InstanceLoadout } from "~/lib/profile/InstanceLoadouts"
import profileRaids from "~/messages/en/profile-raids.json"

/** A link out to the DIM loadout the owner attached to the run a tag points at; the URL has already been checked by ProfileDirectory. */
export function RaidTagLoadoutLink({ loadout }: { loadout: InstanceLoadout }) {
    const { t } = useTranslations("profile-raids", profileRaids)

    return (
        <a
            href={loadout.url}
            target="_blank"
            rel="noopener noreferrer"
            title={
                loadout.note
                    ? t("loadout.titleNote", { note: loadout.note })
                    : t("loadout.titleOpen")
            }
            className="border-line flex h-full items-center border bg-black/50 px-1.5 py-0.5 text-xs font-semibold tracking-wider whitespace-nowrap text-white uppercase hover:bg-black/70">
            {t("loadout.link")}
        </a>
    )
}
