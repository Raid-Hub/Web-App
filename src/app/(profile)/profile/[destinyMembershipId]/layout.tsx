import { type ReactNode } from "react"
import { resolveProfile } from "~/lib/profile/resolveProfile"
import { blockDocumentResponse } from "~/lib/server/blockDocumentResponse"

export default async function Layout(props: {
    children: ReactNode
    params: Promise<{ destinyMembershipId: string }>
}) {
    const { destinyMembershipId } = await props.params
    await blockDocumentResponse(() => resolveProfile(destinyMembershipId))
    return props.children
}
