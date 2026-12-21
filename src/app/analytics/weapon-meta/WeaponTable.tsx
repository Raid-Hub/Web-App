import { Table } from "~/components/Table"
import { type RaidHubWeaponMetric } from "~/services/raidhub/types"
import { WeaponTableRow } from "./WeaponTableRow"

export const WeaponTable = ({
    title,
    data
}: {
    title: string
    data: readonly RaidHubWeaponMetric[]
}) => {
    const id = title.toLowerCase()
    return (
        <section id={id} className="relative">
            <h2 className="mb-2 text-lg font-semibold">{title} Weapons</h2>
            <Table $padding={0.5}>
                <thead>
                    <tr>
                        <th>#</th>
                        <th>Weapon</th>
                        <th>Kills</th>
                        <th>Uses</th>
                    </tr>
                </thead>
                <tbody>
                    {data.map((weapon, idx) => (
                        <WeaponTableRow key={weapon.hash} weapon={weapon} rank={idx + 1} />
                    ))}
                </tbody>
            </Table>
        </section>
    )
}
