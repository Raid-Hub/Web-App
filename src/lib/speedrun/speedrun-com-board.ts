import {
    SpeedrunExpansions,
    SpeedrunRaidAliases,
    SpeedrunVariables,
    destiny2GameId,
    speedrunAllExpansionsKey,
    speedrunExpansionVariableId,
    type RTABoardCategory,
    type SpeedrunFilter,
    type SpeedrunRaidMapping
} from "./speedrun-com-mappings"

export type SpeedrunBoardSelection = {
    version?: string
    ruleset?: string
    patch?: string
    expansion?: string
}

export type ResolvedSpeedrunBoard = {
    mapping: SpeedrunRaidMapping
    category?: RTABoardCategory
    categoryValueId?: string
    filters: { kind: SpeedrunFilter["kind"]; variableId: string; key: string; valueId: string }[]
    expansionKey: string
    expansionValueId?: string
}

const expansionByKey = new Map(SpeedrunExpansions.map(expansion => [expansion.key, expansion]))

export const isSpeedrunCategoryServed = (raid: string, category: string) => {
    const mapping = SpeedrunVariables[raid]
    if (!mapping) return false
    if (!mapping.variable) return category === "all"
    return category in mapping.variable.values
}

const legacyCategoryFallbacks: Record<string, RTABoardCategory[]> = {
    any: ["any-percent", "standard"],
    quad: ["trio"],
    "trio-all-encounters": ["trio"]
}

export const getSpeedrunBoardPath = (raid: string, category: string) => {
    const alias = SpeedrunRaidAliases[raid]
    const target = alias?.raid ?? raid
    const path = `/leaderboards/team/${target}/speedrun/${category}`
    return alias ? `${path}?version=${alias.selection.version}` : path
}

export const resolveLegacySpeedrunRedirect = (raid: string, category: string) => {
    const target = SpeedrunRaidAliases[raid]?.raid ?? raid
    const mapping = SpeedrunVariables[target]
    if (!mapping) return null

    if (isSpeedrunCategoryServed(target, category)) {
        return target === raid ? null : getSpeedrunBoardPath(raid, category)
    }

    const replacement = mapping.variable
        ? legacyCategoryFallbacks[category]?.find(candidate =>
              isSpeedrunCategoryServed(target, candidate)
          )
        : category in legacyCategoryFallbacks
          ? "all"
          : undefined
    if (!replacement) return null
    return getSpeedrunBoardPath(raid, replacement)
}

const resolveFilterKey = (filter: SpeedrunFilter, requested?: string) => {
    if (requested && requested in filter.values) return requested
    return filter.defaultKey
}

export const resolveSpeedrunBoard = (
    raid: string,
    category: string | undefined,
    selection: SpeedrunBoardSelection = {}
): ResolvedSpeedrunBoard => {
    const mapping = SpeedrunVariables[raid]
    if (!mapping) {
        throw new Error(`Speedrun.com mapping not found for ${raid}`)
    }

    let categoryValueId: string | undefined
    let resolvedCategory: RTABoardCategory | undefined
    if (mapping.variable) {
        if (!category || !(category in mapping.variable.values)) {
            throw new Error(`Invalid static category: ${category}`)
        }
        resolvedCategory = category as RTABoardCategory
        categoryValueId = mapping.variable.values[resolvedCategory]?.id
        if (!categoryValueId) {
            throw new Error(`Invalid static category: ${category}`)
        }
    }

    const filters = (mapping.filters ?? []).map(filter => {
        const requested = selection[filter.kind]
        const key = resolveFilterKey(filter, requested)
        const value = filter.values[key]
        if (!value) {
            throw new Error(`Missing ${filter.kind} value ${key} for ${raid}`)
        }
        return {
            kind: filter.kind,
            variableId: filter.variableId,
            key,
            valueId: value.id
        }
    })

    const expansionKey =
        selection.expansion &&
        (selection.expansion === speedrunAllExpansionsKey ||
            expansionByKey.has(selection.expansion))
            ? selection.expansion
            : speedrunAllExpansionsKey
    const expansionValueId =
        expansionKey === speedrunAllExpansionsKey ? undefined : expansionByKey.get(expansionKey)?.id

    return {
        mapping,
        category: resolvedCategory,
        categoryValueId,
        filters,
        expansionKey,
        expansionValueId
    }
}

const appendSpeedrunBoardParams = (url: URL, board: ResolvedSpeedrunBoard) => {
    if (board.mapping.variable && board.categoryValueId) {
        url.searchParams.set(`var-${board.mapping.variable.variableId}`, board.categoryValueId)
    }
    for (const filter of board.filters) {
        url.searchParams.set(`var-${filter.variableId}`, filter.valueId)
    }
    if (board.expansionValueId) {
        url.searchParams.set(`var-${speedrunExpansionVariableId}`, board.expansionValueId)
    }
}

export const buildSpeedrunLeaderboardUrl = (
    raid: string,
    category: string | undefined,
    selection: SpeedrunBoardSelection = {},
    baseUrl: string | URL = "https://www.speedrun.com"
) => {
    const board = resolveSpeedrunBoard(raid, category, selection)
    const url = new URL(
        `/api/v1/leaderboards/${destiny2GameId}/category/${board.mapping.categoryId}`,
        baseUrl
    )
    url.searchParams.set("embed", "players")
    appendSpeedrunBoardParams(url, board)
    return { url, board }
}

export const buildSpeedrunComPageUrl = (
    raid: string,
    category: string | undefined,
    selection: SpeedrunBoardSelection = {}
) => {
    const board = resolveSpeedrunBoard(raid, category, selection)
    const parts = [board.mapping.categoryId]
    if (board.expansionValueId) {
        parts.push(`${speedrunExpansionVariableId}.${board.expansionValueId}`)
    }
    if (board.mapping.variable && board.categoryValueId) {
        parts.push(`${board.mapping.variable.variableId}.${board.categoryValueId}`)
    }
    for (const filter of board.filters) {
        parts.push(`${filter.variableId}.${filter.valueId}`)
    }

    const url = new URL("https://www.speedrun.com/destiny2")
    url.searchParams.set("x", parts.join("-"))
    return url
}

const cartesian = <T>(groups: T[][]): T[][] =>
    groups.reduce<T[][]>(
        (acc, group) => acc.flatMap(prefix => group.map(item => [...prefix, item])),
        [[]]
    )

export type SpeedrunCheckRequest = {
    label: string
    raid: string
    category?: string
    selection: SpeedrunBoardSelection
}

export const listSpeedrunCheckRequests = (): SpeedrunCheckRequest[] => {
    const requests: SpeedrunCheckRequest[] = []

    for (const [raid, mapping] of Object.entries(SpeedrunVariables)) {
        const categories = mapping.variable
            ? (Object.keys(mapping.variable.values) as RTABoardCategory[])
            : [undefined]
        const filterGroups = (mapping.filters ?? []).map(filter =>
            Object.keys(filter.values).map(key => ({ kind: filter.kind, key }))
        )
        const filterCombos = cartesian(filterGroups)

        for (const category of categories) {
            for (const combo of filterCombos) {
                const selection: SpeedrunBoardSelection = {
                    expansion: speedrunAllExpansionsKey
                }
                for (const item of combo) {
                    selection[item.kind] = item.key
                }
                const filterLabel = combo.map(item => `${item.kind}=${item.key}`).join(" ")
                requests.push({
                    label: [raid, category ?? "all", filterLabel, "expansion=all"]
                        .filter(Boolean)
                        .join(" "),
                    raid,
                    category,
                    selection
                })
            }
        }
    }

    const sample = requests[0]
    if (sample) {
        for (const expansion of SpeedrunExpansions) {
            requests.push({
                label: `${sample.raid} ${sample.category ?? "all"} expansion=${expansion.key}`,
                raid: sample.raid,
                category: sample.category,
                selection: {
                    ...sample.selection,
                    expansion: expansion.key
                }
            })
        }
    }

    return requests
}
