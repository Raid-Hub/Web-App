import { Fragment, type ReactNode } from "react"
import en from "../../messages/en.json"
import { MessageFormat } from "./messageFormat"

export type MessageKey = keyof typeof en
export type Messages = Record<MessageKey, string>
export type MessageParams = Record<string, string | number>
export type RichMessageParams = Record<string, ReactNode>

export class Translator {
    static readonly english = new Translator({})

    constructor(private readonly catalog: Partial<Messages>) {}

    /** The viewer's translation, or English for a key the catalog lacks. */
    message(key: MessageKey): string {
        const translated = this.catalog[key]
        return translated === undefined || translated === "" ? en[key] : translated
    }

    readonly text = (key: MessageKey, params?: MessageParams): string =>
        MessageFormat.format(this.message(key), params)

    /** Like text, but placeholders may be filled with elements such as links or bold spans. */
    readonly rich = (key: MessageKey, params: RichMessageParams): ReactNode => {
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
