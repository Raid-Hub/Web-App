const CheatFlags: Record<number, string> = {
    33: "Bit 33",
    34: "Bit 34",
    35: "Bit 35",
    36: "Bit 36",
    37: "Bit 37",
    38: "Bit 38",
    39: "Bit 39",
    40: "Bit 40",
    41: "Bit 41",
    42: "Bit 42",
    43: "Bit 43",
    44: "Bit 44",
    45: "Bit 45",
    46: "Bit 46",
    47: "Bit 47",
    48: "Bit 48",
    49: "Bit 49",
    50: "Bit 50",
    51: "Bit 51",
    52: "Bit 52",
    53: "Solo",
    54: "Total Instance Kills",
    55: "Two Plus Cheaters",
    56: "Player Total Kills",
    57: "Player Weapon Diversity",
    58: "Player Super Kills",
    59: "Player Grenade Kills",
    60: "Too Fast",
    61: "Too Few Players Fresh",
    62: "Too Few Players Checkpoint"
}

export function getCheatCheckReasonsFromBitmask(bitmask: string): string[] {
    const reasons: string[] = []
    const bitmaskNumber = BigInt(bitmask)
    for (let i = 0; i < 64; i++) {
        const flag = BigInt(1) << BigInt(i)
        if ((bitmaskNumber & flag) === flag) {
            const reason = CheatFlags[i]
            if (reason) {
                reasons.push(reason)
            }
        }
    }

    if (reasons.length === 0) {
        return ["Unspecified"]
    }

    return reasons
}
