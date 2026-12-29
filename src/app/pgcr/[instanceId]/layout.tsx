import { type ReactNode } from "react"
import { assertValidPath, prefetchActivity } from "~/lib/pgcr/server"
import { blockDocumentResponse } from "~/lib/server/blockDocumentResponse"

export default async function Layout(props: {
    children: ReactNode
    params: Promise<{ instanceId: string }>
}) {
    const { instanceId } = await props.params
    await blockDocumentResponse(async () => {
        assertValidPath(instanceId)
        await prefetchActivity(instanceId)
    })
    return props.children
}
