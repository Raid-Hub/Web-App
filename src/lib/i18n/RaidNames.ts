import raids from "~/messages/en/raids.json"

type RaidKey = keyof typeof raids

/**
 * Translates a raid name as the RaidHub API spells it. Anything without a catalog entry, such as
 * a new raid or a dungeon, keeps its English name.
 */
export class RaidNames {
    private static readonly keysByEnglishName = new Map(
        (Object.keys(raids) as RaidKey[]).map(key => [raids[key], key])
    )

    constructor(private readonly translate: (key: RaidKey) => string) {}

    localize(englishName: string): string {
        const key = RaidNames.keysByEnglishName.get(englishName)
        return key === undefined ? englishName : this.translate(key)
    }
}
