export type MessageToken = { kind: "text"; value: string } | { kind: "param"; name: string }

const PLACEHOLDER = /\{([A-Za-z][A-Za-z0-9]*)\}/g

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
        const names = MessageFormat.tokenize(message).flatMap(token =>
            token.kind === "param" ? [token.name] : []
        )
        return [...new Set(names)].sort()
    }

    static format(message: string, params: Record<string, string | number> = {}): string {
        return MessageFormat.tokenize(message)
            .map(token => {
                if (token.kind === "text") return token.value
                const value = params[token.name]
                return value === undefined ? `{${token.name}}` : String(value)
            })
            .join("")
    }
}
