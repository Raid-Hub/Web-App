import { type ReactNode } from "react"
import { prefetchMultiPGCR } from "./prefetch"

/** Sits above this segment's loading boundary, so a missing multi-run is answered before anything is streamed. */
export default async function Layout(props: {
    children: ReactNode
    params: Promise<{ multiId: string }>
}) {
    const { multiId } = await props.params
    await prefetchMultiPGCR(multiId)
    return props.children
}
