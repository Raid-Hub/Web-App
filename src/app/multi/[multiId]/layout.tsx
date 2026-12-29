import { type ReactNode } from "react"
import { blockDocumentResponse } from "~/lib/server/blockDocumentResponse"
import { prefetchMultiPGCR } from "./prefetch"

export default async function Layout(props: {
    children: ReactNode
    params: Promise<{ multiId: string }>
}) {
    const { multiId } = await props.params
    await blockDocumentResponse(() => prefetchMultiPGCR(multiId))
    return props.children
}
