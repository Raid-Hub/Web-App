import { type RaidHubModifierDefinition } from "~/services/raidhub/types"

export const resolveModifiers = (
    hashes: readonly number[] | null,
    definitions: readonly RaidHubModifierDefinition[] = []
) => {
    const byHash = new Map(definitions.map(d => [d.hash, d]))
    return (hashes ?? []).flatMap(hash => {
        const definition = byHash.get(hash)
        return definition?.iconPath ? [{ ...definition, iconPath: definition.iconPath }] : []
    })
}
