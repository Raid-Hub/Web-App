import { WeaponIcon } from "~/components/WeaponIcon"
import { useLocale } from "~/components/providers/LocaleManager"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { useItemDefinition } from "~/hooks/dexie"
import { formattedNumber } from "~/lib/presentation/formatting"
import weaponMeta from "~/messages/en/analytics-weapon-meta.json"
import { type RaidHubWeaponMetric } from "~/services/raidhub/types"
import { TableCell, TableRow } from "~/shad/table"

export const WeaponTableRow = ({ weapon, rank }: { weapon: RaidHubWeaponMetric; rank: number }) => {
    const { locale } = useLocale()
    const { t } = useTranslations("analytics-weapon-meta", weaponMeta)
    const definition = useItemDefinition(weapon.hash)
    const displayName = definition?.displayProperties.name ?? t("unknownWeapon")
    return (
        <TableRow>
            <TableCell className="h-12 py-1">{rank}</TableCell>
            <TableCell className="h-12 min-w-0 overflow-hidden py-1">
                <div className="flex min-w-0 items-center justify-start gap-3">
                    <div className="shrink-0">
                        <WeaponIcon
                            size={40}
                            alt={displayName}
                            icon={definition?.displayProperties.icon}
                            iconWatermark={definition?.iconWatermark}
                        />
                    </div>
                    <span className="truncate" title={displayName}>
                        {displayName}
                    </span>
                </div>
            </TableCell>
            <TableCell numeric className="h-12 py-1">
                {formattedNumber(weapon.totalKills, locale)}
            </TableCell>
            <TableCell numeric className="h-12 py-1">
                {formattedNumber(weapon.totalUsage, locale)}
            </TableCell>
        </TableRow>
    )
}
