import { WeaponIcon } from "~/components/WeaponIcon"
import { useLocale } from "~/components/providers/LocaleManager"
import { useItemDefinition } from "~/hooks/dexie"
import { type RaidHubWeaponMetric } from "~/services/raidhub/types"
import { formattedNumber } from "~/util/presentation/formatting"

export const WeaponTableRow = ({ weapon, rank }: { weapon: RaidHubWeaponMetric; rank: number }) => {
    const { locale } = useLocale()
    const definition = useItemDefinition(weapon.hash)
    const displayName = definition?.displayProperties.name ?? "Unknown"
    return (
        <tr>
            <td className="h-16">{rank}</td>
            <td className="h-16">
                <div className="flex min-w-[20ch] items-center justify-start gap-4">
                    <WeaponIcon
                        size={40}
                        alt={displayName}
                        icon={definition?.displayProperties.icon}
                        iconWatermark={definition?.iconWatermark}
                    />
                    <span>{displayName}</span>
                </div>
            </td>
            <td className="h-16">{formattedNumber(weapon.totalKills, locale)}</td>
            <td className="h-16">{formattedNumber(weapon.totalUsage, locale)}</td>
        </tr>
    )
}
