import { notFound } from "next/navigation"
import { type ReactNode } from "react"
import { getUniqueProfileByVanity } from "~/lib/profile/prefetch"
import { blockDocumentResponse } from "~/lib/server/blockDocumentResponse"

export default async function Layout(props: {
    children: ReactNode
    params: Promise<{ vanity: string }>
}) {
    const { vanity } = await props.params
    await blockDocumentResponse(async () => {
        if (!(await getUniqueProfileByVanity(vanity))) {
            notFound()
        }
    })
    return props.children
}
