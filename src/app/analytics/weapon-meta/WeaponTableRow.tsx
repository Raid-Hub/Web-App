import { WeaponIcon } from "~/components/WeaponIcon"
import { useLocale } from "~/components/providers/LocaleManager"
import { useItemDefinition } from "~/hooks/dexie"
import { type RaidHubWeaponMetric } from "~/services/raidhub/types"
import { TableCell, TableRow } from "~/shad/table"
import { formattedNumber } from "~/util/presentation/formatting"

export const WeaponTableRow = ({ weapon, rank }: { weapon: RaidHubWeaponMetric; rank: number }) => {
    const { locale } = useLocale()
    const definition = useItemDefinition(weapon.hash)
    const displayName = definition?.displayProperties.name ?? "Unknown"
    return (
        <TableRow>
            <TableCell className="h-16">{rank}</TableCell>
            <TableCell className="h-16">
                <div className="flex min-w-[20ch] items-center justify-start gap-4">
                    <WeaponIcon
                        size={40}
                        alt={displayName}
                        icon={definition?.displayProperties.icon}
                        iconWatermark={definition?.iconWatermark}
                    />
                    <span>{displayName}</span>
                </div>
            </TableCell>
            <TableCell numeric className="h-16">
                {formattedNumber(weapon.totalKills, locale)}
            </TableCell>
            <TableCell numeric className="h-16">
                {formattedNumber(weapon.totalUsage, locale)}
            </TableCell>
        </TableRow>
    )
}
