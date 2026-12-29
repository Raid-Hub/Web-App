import { Fragment, type ReactNode } from "react"
import { MessageFormat } from "./messageFormat"

export type MessageCatalog = Record<string, string>
export type MessageParams = Record<string, string | number>
export type RichMessageParams = Record<string, ReactNode>

/** Reads one namespace: the viewer's translation where it has the key, English otherwise. */
export class Translator<English extends MessageCatalog> {
    constructor(
        private readonly english: English,
        private readonly catalog: Partial<MessageCatalog>,
        private readonly locale = "en"
    ) {}

    message(key: keyof English & string): string {
        const translated = this.catalog[key]
        return translated === undefined || translated === "" ? this.english[key] : translated
    }

    readonly text = (key: keyof English & string, params?: MessageParams): string =>
        MessageFormat.format(this.message(key), params, this.catalog[key] ? this.locale : "en")

    /** Like text, but placeholders may be filled with elements such as links or bold spans. */
    readonly rich = (key: keyof English & string, params: RichMessageParams): ReactNode => {
        const nodes: ReactNode[] = []
        let text = ""
        for (const token of MessageFormat.tokenize(this.message(key))) {
            const value =
                token.kind === "text" ? token.value : (params[token.name] ?? `{${token.name}}`)
            if (typeof value === "string" || typeof value === "number") {
                text += value
                continue
            }
            if (text) nodes.push(text)
            text = ""
            nodes.push(<Fragment key={nodes.length}>{value}</Fragment>)
        }
        if (text) nodes.push(text)
        return nodes
    }
}
