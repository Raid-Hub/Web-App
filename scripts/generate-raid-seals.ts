/**
 * Writes src/lib/profile/seal-data from Bungie's public manifest. Run with
 * `bun scripts/generate-raid-seals.ts` when a raid or Pantheon season is added.
 */
import type {
    DestinyObjectiveDefinition,
    DestinyPresentationNodeDefinition,
    DestinyRecordDefinition
} from "bungie-net-core/models"
import { writeFile } from "node:fs/promises"

const LANGUAGES = ["en", "es"] as const

/** Seal node, the raid's own triumph node if Bungie has one, and the RaidHub activity ids. */
const SEALS = [
    { key: "desert-perpetual", activityIds: [15, 16], sealNode: 3954661385 },
    { key: "salvations-edge", activityIds: [14], sealNode: 334829503, raidNode: 2657827258 },
    { key: "crotas-end", activityIds: [13], sealNode: 238107129, raidNode: 2782956855 },
    { key: "root-of-nightmares", activityIds: [12], sealNode: 1976056830, raidNode: 4114450368 },
    { key: "kings-fall", activityIds: [11], sealNode: 2613142083, raidNode: 3596566041 },
    { key: "vow-of-the-disciple", activityIds: [10], sealNode: 2886738008, raidNode: 3779087602 },
    { key: "vault-of-glass", activityIds: [9], sealNode: 3734352323, raidNode: 132375837 },
    { key: "deep-stone-crypt", activityIds: [8], sealNode: 2960810718, raidNode: 1726708384 },
    { key: "garden-of-salvation", activityIds: [7], sealNode: 1827854727, raidNode: 615240848 },
    { key: "last-wish", activityIds: [4], sealNode: 1486062207, raidNode: 1525933460 },
    { key: "pantheon-monument-of-triumph", activityIds: [102], sealNode: 548534407 },
    { key: "pantheon-into-the-light", activityIds: [101], sealNode: 3492865493 }
]

const LEGACY_NODE_NAME = "Legacy Titles"

const get = async <T>(path: string) => {
    const res = await fetch(`https://www.bungie.net${path}`)
    if (!res.ok) throw new Error(`${res.status} ${path}`)
    return (await res.json()) as T
}

const manifest = await get<{
    Response: { jsonWorldComponentContentPaths: Record<string, Record<string, string>> }
}>("/Platform/Destiny2/Manifest/")

const load = async (language: string) => {
    const paths = manifest.Response.jsonWorldComponentContentPaths[language]
    const [nodes, records, objectives] = await Promise.all([
        get<Record<number, DestinyPresentationNodeDefinition>>(
            paths.DestinyPresentationNodeDefinition
        ),
        get<Record<number, DestinyRecordDefinition>>(paths.DestinyRecordDefinition),
        get<Record<number, DestinyObjectiveDefinition>>(paths.DestinyObjectiveDefinition)
    ])
    return { nodes, records, objectives }
}

const english = await load("en")

const isLegacy = (nodeHash: number): boolean =>
    (english.nodes[nodeHash].parentNodeHashes ?? []).some(
        parent =>
            english.nodes[parent].displayProperties.name === LEGACY_NODE_NAME || isLegacy(parent)
    )

/** Drops the boilerplate from English encounter objectives, which the checklist already implies. */
const label = (language: string, description: string) =>
    language === "en" ? description.replace(/ (encounter )?completed$/i, "") : description

const write = (name: string, data: unknown) =>
    writeFile(`src/lib/profile/seal-data/${name}.json`, JSON.stringify(data, null, 4) + "\n")

for (const language of LANGUAGES) {
    const { nodes, records, objectives } = language === "en" ? english : await load(language)
    const recordsOf = (node: number) => nodes[node].children.records.map(r => r.recordHash)

    const seals = SEALS.map(({ key, activityIds, sealNode, raidNode }) => {
        const completionHash = nodes[sealNode].completionRecordHash!
        const sealRecords = recordsOf(sealNode)
        return {
            key,
            activityIds,
            recordHash: completionHash,
            title: Object.values(records[completionHash].titleInfo.titlesByGender)[0],
            icon: nodes[sealNode].displayProperties.icon,
            legacy: isLegacy(sealNode),
            triumphs: sealRecords,
            otherTriumphs: raidNode
                ? recordsOf(raidNode).filter(hash => !sealRecords.includes(hash))
                : []
        }
    })

    const triumphs = Object.fromEntries(
        seals
            .flatMap(seal => [...seal.triumphs, ...seal.otherTriumphs])
            .map(hash => {
                const record = records[hash]
                return [
                    hash,
                    {
                        name: record.displayProperties.name,
                        description: record.displayProperties.description,
                        icon: record.displayProperties.icon ?? null,
                        objectives: Object.fromEntries(
                            [
                                ...(record.objectiveHashes ?? []),
                                ...(record.intervalInfo?.intervalObjectives ?? []).map(
                                    i => i.intervalObjectiveHash
                                )
                            ].map(o => [
                                o,
                                label(language, objectives[o]?.progressDescription ?? "")
                            ])
                        )
                    }
                ]
            })
    )

    await write(`seals.${language}`, seals)
    await write(`triumphs.${language}`, triumphs)
}
