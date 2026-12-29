export type MessageToken = { kind: "text"; value: string } | { kind: "param"; name: string }

const PLACEHOLDER = /\{([A-Za-z][A-Za-z0-9]*)\}/g

type MessagePart =
    | { kind: "text"; value: string }
    | { kind: "argument"; name: string }
    | {
          kind: "choice"
          name: string
          type: "plural" | "selectordinal" | "select"
          offset: number
          options: Map<string, MessagePart[]>
      }

const matchingBrace = (message: string, start: number): number => {
    let depth = 0
    for (let index = start; index < message.length; index++) {
        if (message[index] === "{") depth++
        if (message[index] === "}" && --depth === 0) return index
    }
    return -1
}

const splitArgument = (argument: string): [string, string | null, string | null] => {
    let depth = 0
    const commas: number[] = []
    for (let index = 0; index < argument.length; index++) {
        if (argument[index] === "{") depth++
        if (argument[index] === "}") depth--
        if (argument[index] === "," && depth === 0 && commas.length < 2) commas.push(index)
    }
    const [first, second] = commas
    if (first === undefined) return [argument.trim(), null, null]
    return [
        argument.slice(0, first).trim(),
        second === undefined
            ? argument.slice(first + 1).trim()
            : argument.slice(first + 1, second).trim(),
        second === undefined ? null : argument.slice(second + 1).trim()
    ]
}

const parseOptions = (optionsText: string): Map<string, MessagePart[]> => {
    const options = new Map<string, MessagePart[]>()
    let index = 0
    while (index < optionsText.length) {
        while (/\s/.test(optionsText[index] ?? "")) index++
        const keyStart = index
        while (index < optionsText.length && !/[\s{]/.test(optionsText[index])) index++
        const key = optionsText.slice(keyStart, index)
        while (/\s/.test(optionsText[index] ?? "")) index++
        if (!key || optionsText[index] !== "{") break
        const close = matchingBrace(optionsText, index)
        if (close < 0) break
        options.set(key, parseMessage(optionsText.slice(index + 1, close)))
        index = close + 1
    }
    return options
}

const parseMessage = (message: string): MessagePart[] => {
    const parts: MessagePart[] = []
    let cursor = 0
    while (cursor < message.length) {
        const open = message.indexOf("{", cursor)
        if (open < 0) {
            parts.push({ kind: "text", value: message.slice(cursor) })
            break
        }
        if (open > cursor) parts.push({ kind: "text", value: message.slice(cursor, open) })
        const close = matchingBrace(message, open)
        if (close < 0) {
            parts.push({ kind: "text", value: message.slice(open) })
            break
        }
        const [name, type, content] = splitArgument(message.slice(open + 1, close))
        if (type === "plural" || type === "selectordinal" || type === "select") {
            const offsetMatch = type === "select" ? null : content?.match(/^\s*offset:(\d+)/)
            const optionsText = offsetMatch
                ? content!.slice(offsetMatch[0].length)
                : (content ?? "")
            parts.push({
                kind: "choice",
                name,
                type,
                offset: Number(offsetMatch?.[1] ?? 0),
                options: parseOptions(optionsText)
            })
        } else {
            parts.push({ kind: "argument", name })
        }
        cursor = close + 1
    }
    return parts
}

const collectPlaceholders = (parts: MessagePart[]): string[] =>
    parts.flatMap(part => {
        if (part.kind === "text") return []
        if (part.kind === "argument") return [part.name]
        return [part.name, ...[...part.options.values()].flatMap(collectPlaceholders)]
    })

const formatParts = (
    parts: MessagePart[],
    params: Record<string, string | number>,
    locale: string,
    pluralValue?: number
): string =>
    parts
        .map(part => {
            if (part.kind === "text") {
                return pluralValue === undefined
                    ? part.value
                    : part.value.replaceAll("#", new Intl.NumberFormat(locale).format(pluralValue))
            }
            if (part.kind === "argument") {
                const value = params[part.name]
                return value === undefined ? `{${part.name}}` : String(value)
            }

            const value = params[part.name]
            const fallback = part.options.get("other") ?? []
            if (part.type === "select") {
                const selected = part.options.get(String(value)) ?? fallback
                return formatParts(selected, params, locale, pluralValue)
            }
            if (typeof value !== "number") {
                return `{${part.name}}`
            }
            const exact = part.options.get(`=${value}`)
            const adjusted = value - part.offset
            const category = new Intl.PluralRules(locale, {
                type: part.type === "selectordinal" ? "ordinal" : "cardinal"
            }).select(adjusted)
            return formatParts(
                exact ?? part.options.get(category) ?? fallback,
                params,
                locale,
                adjusted
            )
        })
        .join("")

export class MessageFormat {
    static tokenize(message: string): MessageToken[] {
        const tokens: MessageToken[] = []
        let cursor = 0
        for (const match of message.matchAll(PLACEHOLDER)) {
            const start = match.index ?? 0
            if (start > cursor) tokens.push({ kind: "text", value: message.slice(cursor, start) })
            tokens.push({ kind: "param", name: match[1] })
            cursor = start + match[0].length
        }
        if (cursor < message.length) tokens.push({ kind: "text", value: message.slice(cursor) })
        return tokens
    }

    /** Sorted, de-duplicated placeholder names. */
    static placeholders(message: string): string[] {
        return [...new Set(collectPlaceholders(parseMessage(message)))].sort()
    }

    static format(
        message: string,
        params: Record<string, string | number> = {},
        locale = "en"
    ): string {
        return formatParts(parseMessage(message), params, locale)
    }
}
