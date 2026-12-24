import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import weaponMeta from "~/messages/en/analytics-weapon-meta.json"
import { type RaidHubWeaponMetric } from "~/services/raidhub/types"
import { Table, TableBody, TableHead, TableHeader, TableRow } from "~/shad/table"
import { WeaponTableRow } from "./WeaponTableRow"

const HEADING_KEYS = {
    kinetic: "kineticWeapons",
    energy: "energyWeapons",
    power: "powerWeapons"
} as const

export const WeaponTable = ({
    slot,
    data
}: {
    slot: keyof typeof HEADING_KEYS
    data: readonly RaidHubWeaponMetric[]
}) => {
    const { t } = useTranslations("analytics-weapon-meta", weaponMeta)
    return (
        <section id={slot} className="relative">
            <h2 className="mb-2 text-lg font-semibold">{t(HEADING_KEYS[slot])}</h2>
            <Table className="table-fixed [&_:is(th,td):first-child]:pl-0">
                <TableHeader>
                    <TableRow>
                        <TableHead className="w-10">{t("columnRank")}</TableHead>
                        <TableHead>{t("columnWeapon")}</TableHead>
                        <TableHead numeric className="w-20">
                            {t("columnKills")}
                        </TableHead>
                        <TableHead numeric className="w-20">
                            {t("columnUses")}
                        </TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {data.map((weapon, idx) => (
                        <WeaponTableRow key={weapon.hash} weapon={weapon} rank={idx + 1} />
                    ))}
                </TableBody>
            </Table>
        </section>
    )
}
