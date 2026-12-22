// Index i is bit i of the API's cheatCheckBitmask: CheatFlagIndex in API src/schema/components/InstanceStanding.ts.
const CheatFlagNames: readonly string[] = [
    "Manual",
    "Leviathan",
    "Eater of Worlds",
    "Spire of Stars",
    "Last Wish",
    "Scourge of the Past",
    "Crown of Sorrow",
    "Garden of Salvation",
    "Deep Stone Crypt",
    "Vault of Glass",
    "Vow of the Disciple",
    "King's Fall",
    "Root of Nightmares",
    "Crota's End",
    "Salvation's Edge",
    ...Array.from({ length: 18 }, (_, i) => `Raid ${15 + i}`),
    "Pantheon",
    ...Array.from({ length: 13 }, (_, i) => `Bit ${34 + i}`),
    "Player Heavy Ammo Kills",
    "Fast Lowman Checkpoint",
    "Unlikely Lowman",
    "Player Kills Share",
    "Time Dilation",
    "First Clear",
    "Solo",
    "Total Instance Kills",
    "Two Plus Cheaters",
    "Player Total Kills",
    "Player Weapon Diversity",
    "Player Super Kills",
    "Player Grenade Kills",
    "Too Fast",
    "Too Few Players Fresh",
    "Too Few Players Checkpoint"
]

export function getCheatCheckReasonsFromBitmask(bitmask: string): string[] {
    const bits = BigInt(bitmask)
    const reasons = CheatFlagNames.filter((_, i) => (bits >> BigInt(i)) & BigInt(1))
    return reasons.length > 0 ? reasons : ["Unspecified"]
}
