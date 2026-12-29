import { notFound } from "next/navigation"
import { type ReactNode } from "react"
import { getUniqueProfileByVanity } from "~/lib/profile/prefetch"

/** Sits above this segment's loading boundary, so a missing player is answered before anything is streamed. */
export default async function Layout(props: {
    children: ReactNode
    params: Promise<{ vanity: string }>
}) {
    const { vanity } = await props.params
    if (!(await getUniqueProfileByVanity(vanity))) {
        notFound()
    }
    return props.children
}
