import { notFound } from "next/navigation"
import { type ReactNode } from "react"
import { isValidClanGroupId } from "~/lib/destiny/routeParams"
import { blockDocumentResponse } from "~/lib/server/blockDocumentResponse"
import { getClan } from "../server"

export default async function Layout(props: {
    children: ReactNode
    params: Promise<{ groupId: string }>
}) {
    const { groupId } = await props.params
    await blockDocumentResponse(async () => {
        if (!isValidClanGroupId(groupId) || !(await getClan(groupId))) {
            notFound()
        }
    })
    return props.children
}
