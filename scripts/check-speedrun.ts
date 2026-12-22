#!/usr/bin/env bun
/**
 * Re-verify every mapped Speedrun.com board against the live API.
 * Run: bun run check:speedrun
 */
import {
    buildSpeedrunLeaderboardUrl,
    listSpeedrunCheckRequests
} from "../src/lib/speedrun/speedrun-com-board"
import {
    destiny2GameId,
    SpeedrunExpansions,
    SpeedrunVariables,
    speedrunExpansionVariableId
} from "../src/lib/speedrun/speedrun-com-mappings"

const baseUrl = "https://www.speedrun.com"
const requestGapMs = 1100

type LiveVariable = {
    id: string
    name: string
    "is-subcategory": boolean
    mandatory: boolean
    values: { values: Record<string, { label: string }> }
}

type LiveCategory = {
    id: string
    name: string
    variables?: { data: LiveVariable[] }
}

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))

function fail(message: string): never {
    console.error(message)
    process.exit(1)
    throw new Error(message)
}

const readMessage = async (response: Response) => {
    try {
        const body = (await response.clone().json()) as { message?: unknown }
        if (typeof body.message === "string" && body.message.length > 0) return body.message
    } catch {
        // Fall through to status text when the body is not JSON.
    }
    return response.statusText || "Unknown Speedrun.com error"
}

const categoriesResponse = await fetch(
    `${baseUrl}/api/v1/games/${destiny2GameId}/categories?embed=variables`
)
if (!categoriesResponse.ok) {
    fail(
        `GET /games/${destiny2GameId}/categories?embed=variables failed: ${categoriesResponse.status} ${await readMessage(categoriesResponse)}`
    )
}

const categoriesBody = (await categoriesResponse.json()) as { data: LiveCategory[] }
const categoriesById = new Map(categoriesBody.data.map(category => [category.id, category]))

const liveExpansion = categoriesBody.data
    .flatMap(category => category.variables?.data ?? [])
    .find(variable => variable.id === speedrunExpansionVariableId)
if (!liveExpansion) {
    fail(`Expansion variable ${speedrunExpansionVariableId} is missing from the live game`)
}

const liveExpansionIds = new Set(Object.keys(liveExpansion.values.values))
for (const expansion of SpeedrunExpansions) {
    if (!liveExpansionIds.has(expansion.id)) {
        fail(`Mapped expansion ${expansion.id} (${expansion.displayName}) is missing from the live API`)
    }
}
for (const liveId of liveExpansionIds) {
    if (!SpeedrunExpansions.some(expansion => expansion.id === liveId)) {
        fail(
            `Live expansion ${liveId} (${liveExpansion.values.values[liveId]?.label}) is not in the mapping`
        )
    }
}

for (const [raid, mapping] of Object.entries(SpeedrunVariables)) {
    const category = categoriesById.get(mapping.categoryId)
    if (!category) {
        fail(`${raid}: mapped category ${mapping.categoryId} is missing from the live API`)
    }

    const variables = category.variables?.data ?? []
    const variablesById = new Map(variables.map(variable => [variable.id, variable]))

    if (mapping.variable) {
        const liveVariable = variablesById.get(mapping.variable.variableId)
        if (!liveVariable) {
            fail(`${raid}: mapped variable ${mapping.variable.variableId} is missing`)
        }
        if (!liveVariable["is-subcategory"]) {
            fail(`${raid}: mapped variable ${mapping.variable.variableId} is no longer a subcategory`)
        }
        for (const [key, value] of Object.entries(mapping.variable.values)) {
            if (!value) continue
            const liveValue = liveVariable.values.values[value.id]
            if (!liveValue) {
                fail(`${raid} ${key}: mapped value ${value.id} is missing from variable ${liveVariable.id}`)
            }
        }
    }

    for (const filter of mapping.filters ?? []) {
        const liveVariable = variablesById.get(filter.variableId)
        if (!liveVariable) {
            fail(`${raid}: mapped ${filter.kind} variable ${filter.variableId} is missing`)
        }
        if (!liveVariable["is-subcategory"]) {
            fail(`${raid}: mapped ${filter.kind} variable ${filter.variableId} is no longer a subcategory`)
        }
        for (const [key, value] of Object.entries(filter.values)) {
            if (!liveVariable.values.values[value.id]) {
                fail(
                    `${raid} ${filter.kind}=${key}: mapped value ${value.id} is missing from variable ${liveVariable.id}`
                )
            }
        }
    }

    const mappedSubcategoryIds = new Set<string>([
        ...(mapping.variable ? [mapping.variable.variableId] : []),
        ...(mapping.filters ?? []).map(filter => filter.variableId)
    ])
    for (const variable of variables) {
        if (variable.mandatory && variable["is-subcategory"] && !mappedSubcategoryIds.has(variable.id)) {
            fail(
                `${raid}: category ${mapping.categoryId} has mandatory subcategory ${variable.id} (${variable.name}) that the mapping does not set`
            )
        }
    }
}

const requests = listSpeedrunCheckRequests()
console.log(`Checking ${requests.length} live Speedrun.com leaderboard requests`)

let failed = 0
for (const [index, request] of requests.entries()) {
    if (index > 0) await sleep(requestGapMs)

    const { url } = buildSpeedrunLeaderboardUrl(
        request.raid,
        request.category,
        request.selection,
        baseUrl
    )
    const response = await fetch(url)
    if (!response.ok) {
        failed += 1
        console.error(
            `FAIL ${request.label}: ${response.status} ${await readMessage(response)} (${url})`
        )
        continue
    }

    const body = (await response.json()) as { data?: { runs?: unknown[] } }
    const runCount = Array.isArray(body.data?.runs) ? body.data.runs.length : 0
    console.log(`OK ${request.label}: ${response.status} ${runCount} runs`)
}

if (failed > 0) {
    fail(`${failed} Speedrun.com leaderboard request(s) failed`)
}

console.log("All mapped Speedrun.com boards returned HTTP 200")
