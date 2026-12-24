"use client"

import { Collection } from "@discordjs/collection"
import Image from "next/image"
import { useMemo } from "react"
import Link from "~/components/Link"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { usePGCRContext } from "~/hooks/pgcr/ClientStateManager"
import { bungieItemUrl, getBungieDisplayName } from "~/lib/destiny"
import { type PlayerStats } from "~/lib/pgcr/types"
import players from "~/messages/en/pgcr-players.json"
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
    const { t } = useTranslations("pgcr-players", players)

    const slots = [
        { label: t("weapons.kinetic"), weapons: kineticWeapons },
        { label: t("weapons.energy"), weapons: energyWeapons },
        { label: t("weapons.power"), weapons: powerWeapons }
    ].filter(slot => slot.weapons.size > 0)

    if (slots.length === 0) {
        return null
    }

    return (
        <div className="overflow-x-auto">
            <div
                className="divide-rule grid divide-x"
                style={{
                    gridTemplateColumns: `repeat(${slots.length}, minmax(${compact ? "9rem" : "11rem"}, 1fr))`,
                    minWidth: `${slots.length * (compact ? 9 : 11)}rem`
                }}>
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
}) => {
    const { t } = useTranslations("pgcr-players", players)
    const unknownWeapon = t("weapons.unknown")

    return (
        <div>
            <div className="border-rule text-subtle border-b px-3 py-2 text-xs font-semibold tracking-wider uppercase">
                {label}
            </div>
            <div className="divide-rule divide-y">
                {weapons.map((weapon, hash) => (
                    <WeaponRow
                        key={hash}
                        weaponHash={hash}
                        kills={weapon.kills}
                        precisionKills={weapon.precisionKills}
                        totalKills={totalKills}
                        weaponName={weaponsMap.get(hash)?.displayProperties.name ?? unknownWeapon}
                        icon={weaponsMap.get(hash)?.displayProperties.icon ?? ""}
                        users={weapon.users}
                        showUsers={showUsers}
                    />
                ))}
            </div>
        </div>
    )
}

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
    const { t } = useTranslations("pgcr-players", players)
    const imageUrl = bungieItemUrl(icon)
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
        <HoverNote note={showUsers ? userNames : null} className="block">
            <div className="flex items-center gap-3 px-3 py-2.5">
                <div className="bg-rule flex size-9 shrink-0 items-center justify-center overflow-hidden">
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
                <div className="min-w-0 flex-1">
                    <Link
                        className="hover:text-foreground block truncate text-sm"
                        target="_blank"
                        rel="noopener"
                        href={`https://destiny.report/w/${weaponHash}`}>
                        {weaponName}
                    </Link>
                    <span className="text-subtle text-xs">
                        {showUsers
                            ? t(users.size === 1 ? "weapons.playerOne" : "weapons.playerOther", {
                                  count: users.size
                              })
                            : t("weapons.precision", { percent: precisionPct.toFixed(0) })}
                    </span>
                </div>
                <div className="shrink-0 text-right tabular-nums">
                    <div className="text-foreground/85 text-base font-medium">
                        {kills.toLocaleString()}
                    </div>
                    <div className="text-subtle text-xs">{sharePct.toFixed(1)}%</div>
                </div>
            </div>
        </HoverNote>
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
        <WeaponTable
            kineticWeapons={kineticWeapons}
            energyWeapons={energyWeapons}
            powerWeapons={powerWeapons}
            stats={stats}
            showUsers
        />
    )
}
