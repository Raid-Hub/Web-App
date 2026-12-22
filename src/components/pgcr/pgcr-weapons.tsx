"use client"

import { Collection } from "@discordjs/collection"
import Image from "next/image"
import Link from "next/link"
import { useMemo } from "react"
import { usePGCRContext } from "~/hooks/pgcr/ClientStateManager"
import { type PlayerStats } from "~/lib/pgcr/types"
import { cn } from "~/lib/tw"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "~/shad/table"
import { bungieItemUrl, getBungieDisplayName } from "~/util/destiny"
import { HoverNote } from "./hover-note"

interface WeaponData {
    kills: number
    precisionKills: number
    users: Set<string>
}

const KINETIC_BUCKET = 1498876634
const ENERGY_BUCKET = 2465295065
const POWER_BUCKET = 953998645

export const useCanonicalWeaponHash = () => {
    const { weaponsMap } = usePGCRContext()

    return useMemo(() => {
        const firstHashByAppearance = new Map<string, number>()
        const canonicalByHash = new Map<number, number>()
        weaponsMap.forEach((definition, hash) => {
            const appearance = `${definition.displayProperties.name}|${definition.displayProperties.icon}`
            const first = firstHashByAppearance.get(appearance)
            if (first === undefined) {
                firstHashByAppearance.set(appearance, hash)
                canonicalByHash.set(hash, hash)
            } else {
                canonicalByHash.set(hash, first)
            }
        })

        return (hash: number) => canonicalByHash.get(hash) ?? hash
    }, [weaponsMap])
}

export const WeaponTable = ({
    kineticWeapons,
    energyWeapons,
    powerWeapons,
    stats,
    showUsers,
    compact = false
}: {
    kineticWeapons: Collection<number, WeaponData>
    energyWeapons: Collection<number, WeaponData>
    powerWeapons: Collection<number, WeaponData>
    stats: PlayerStats
    showUsers: boolean
    compact?: boolean
}) => {
    const { weaponsMap } = usePGCRContext()

    const slots = [
        { label: "Kinetic", weapons: kineticWeapons },
        { label: "Energy", weapons: energyWeapons },
        { label: "Power", weapons: powerWeapons }
    ].filter(slot => slot.weapons.size > 0)

    if (slots.length === 0) {
        return null
    }

    return (
        <div className={cn("grid items-start gap-8", compact ? "gap-6" : "lg:grid-cols-3")}>
            {slots.map(slot => (
                <WeaponSlot
                    key={slot.label}
                    label={slot.label}
                    weapons={slot.weapons}
                    weaponsMap={weaponsMap}
                    totalKills={stats.kills}
                    showUsers={showUsers}
                />
            ))}
        </div>
    )
}

const WeaponSlot = ({
    label,
    weapons,
    weaponsMap,
    totalKills,
    showUsers
}: {
    label: string
    weapons: Collection<number, WeaponData>
    weaponsMap: ReturnType<typeof usePGCRContext>["weaponsMap"]
    totalKills: number
    showUsers: boolean
}) => (
    <Table>
        <TableHeader>
            <TableRow>
                <TableHead>{label}</TableHead>
                <TableHead numeric>Kills</TableHead>
                <TableHead numeric>Share</TableHead>
            </TableRow>
        </TableHeader>
        <TableBody>
            {weapons.map((weapon, hash) => (
                <WeaponRow
                    key={hash}
                    weaponHash={hash}
                    kills={weapon.kills}
                    precisionKills={weapon.precisionKills}
                    totalKills={totalKills}
                    weaponName={weaponsMap.get(hash)?.displayProperties.name ?? "Unknown"}
                    icon={weaponsMap.get(hash)?.displayProperties.icon ?? ""}
                    users={weapon.users}
                    showUsers={showUsers}
                />
            ))}
        </TableBody>
    </Table>
)

interface WeaponRowProps {
    kills: number
    precisionKills: number
    totalKills: number
    weaponHash: number
    icon: string
    weaponName: string
    users: Set<string>
    showUsers: boolean
}

const WeaponRow = ({
    kills,
    precisionKills,
    totalKills,
    weaponName,
    icon,
    users,
    showUsers,
    weaponHash
}: WeaponRowProps) => {
    const { data } = usePGCRContext()
    const imageUrl = bungieItemUrl(icon ?? "")
    const sharePct = totalKills > 0 ? (kills / totalKills) * 100 : 0
    const precisionPct = kills > 0 ? (100 * precisionKills) / kills : 0
    const userNames = Array.from(users)
        .map(id => {
            const player = data.players.find(p => p.playerInfo.membershipId === id)
            return player ? getBungieDisplayName(player.playerInfo, { excludeCode: true }) : null
        })
        .filter((name): name is string => name != null)
        .join(", ")

    return (
        <TableRow>
            <TableCell className="py-2">
                <HoverNote note={showUsers ? userNames : null}>
                    <div className="flex items-center gap-3">
                        <div className="bg-raise flex size-8 shrink-0 items-center justify-center overflow-hidden">
                            {imageUrl && (
                                <Image
                                    unoptimized
                                    src={imageUrl}
                                    alt={weaponName}
                                    className="h-full w-full object-contain"
                                    width={72}
                                    height={72}
                                />
                            )}
                        </div>
                        <div className="min-w-0">
                            <Link
                                className="hover:text-foreground block max-w-[14rem] truncate"
                                target="_blank"
                                rel="noopener"
                                href={`https://destiny.report/w/${weaponHash}`}>
                                {weaponName}
                            </Link>
                            {showUsers ? (
                                <span className="text-subtle text-xs">
                                    {users.size} player{users.size !== 1 ? "s" : ""}
                                </span>
                            ) : (
                                <span className="text-subtle text-xs">
                                    {precisionPct.toFixed(0)}% precision
                                </span>
                            )}
                        </div>
                    </div>
                </HoverNote>
            </TableCell>
            <TableCell numeric className="py-2">
                {kills.toLocaleString()}
            </TableCell>
            <TableCell numeric className="text-subtle py-2">
                {sharePct.toFixed(1)}%
            </TableCell>
        </TableRow>
    )
}

export const AllPgcrWeaponsWrapper = (stats: PlayerStats) => {
    const { data, weaponsMap } = usePGCRContext()
    const canonicalWeaponHash = useCanonicalWeaponHash()
    const { kineticWeapons, energyWeapons, powerWeapons } = useMemo(() => {
        const weaponStats = new Collection<number, WeaponData>()
        data.players.forEach(player => {
            player.characters.forEach(character => {
                character.weapons.forEach(weapon => {
                    const hash = canonicalWeaponHash(weapon.weaponHash)
                    const prev = weaponStats.get(hash)
                    weaponStats.set(hash, {
                        kills: (prev?.kills ?? 0) + weapon.kills,
                        precisionKills: (prev?.precisionKills ?? 0) + weapon.precisionKills,
                        users: (prev?.users ?? new Set<string>()).add(
                            player.playerInfo.membershipId
                        )
                    })
                })
            })
        })

        weaponStats.sort((a, b) => b.kills - a.kills)

        const byBucket = (bucketHash: number) =>
            weaponStats.filter(
                (_, key) => weaponsMap.get(key)?.inventory?.bucketTypeHash === bucketHash
            )

        return {
            kineticWeapons: byBucket(KINETIC_BUCKET),
            energyWeapons: byBucket(ENERGY_BUCKET),
            powerWeapons: byBucket(POWER_BUCKET)
        }
    }, [data, weaponsMap, canonicalWeaponHash])

    if (!kineticWeapons.size && !energyWeapons.size && !powerWeapons.size) {
        return null
    }

    return (
        <section>
            <h2 className="mb-3 text-lg font-semibold">Weapons</h2>
            <WeaponTable
                kineticWeapons={kineticWeapons}
                energyWeapons={energyWeapons}
                powerWeapons={powerWeapons}
                stats={stats}
                showUsers
            />
        </section>
    )
}
