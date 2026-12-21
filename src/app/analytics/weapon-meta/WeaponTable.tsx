import { type RaidHubWeaponMetric } from "~/services/raidhub/types"
import { Table, TableBody, TableHead, TableHeader, TableRow } from "~/shad/table"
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
            <Table className="table-fixed [&_:is(th,td):first-child]:pl-0">
                <TableHeader>
                    <TableRow>
                        <TableHead className="w-10">#</TableHead>
                        <TableHead>Weapon</TableHead>
                        <TableHead numeric className="w-20">
                            Kills
                        </TableHead>
                        <TableHead numeric className="w-20">
                            Uses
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
