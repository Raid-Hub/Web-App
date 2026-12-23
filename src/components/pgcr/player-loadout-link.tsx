import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { trpc } from "~/lib/trpc"
import panel from "~/messages/en/pgcr-player-panel.json"

/** The DIM loadout the player attached to this instance, shown to every visitor; the stored URL was checked when the profile was read. */
export const PlayerLoadoutLink = ({
    membershipId,
    instanceId
}: {
    membershipId: string
    instanceId: string
}) => {
    const { t } = useTranslations("pgcr-player-panel", panel)
    const { data: loadout } = trpc.profile.getUnique.useQuery(
        { destinyMembershipId: membershipId },
        { select: profile => profile?.instanceLoadouts[instanceId] }
    )

    if (!loadout) return null

    return (
        <a
            href={loadout.url}
            target="_blank"
            rel="noopener noreferrer"
            title={loadout.note ? t("loadoutNoteTitle", { note: loadout.note }) : t("loadoutTitle")}
            className="text-hyperlink shrink-0 text-xs font-semibold hover:underline">
            {t("loadout")}
        </a>
    )
}
