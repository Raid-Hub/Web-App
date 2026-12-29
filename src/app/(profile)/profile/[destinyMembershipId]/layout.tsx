import { type ReactNode } from "react"
import { resolveProfile } from "~/lib/profile/resolveProfile"

/** Sits above this segment's loading boundary, so a missing or moved player is answered before anything is streamed. */
export default async function Layout(props: {
    children: ReactNode
    params: Promise<{ destinyMembershipId: string }>
}) {
    const { destinyMembershipId } = await props.params
    await resolveProfile(destinyMembershipId)
    return props.children
}
