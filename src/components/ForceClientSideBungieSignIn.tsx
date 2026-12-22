"use client"

import { type ReactNode } from "react"
import { useSession } from "~/hooks/app/useSession"
import { AuthClient } from "~/lib/auth/AuthClient"
import { type Session } from "~/lib/auth/session"

export function ForceClientSideBungieSignIn(props: {
    callbackUrl?: string
    whenSignedIn: (session: Session) => ReactNode
}) {
    const { data } = useSession({
        required: true,
        onUnauthenticated() {
            AuthClient.signIn({ callbackUrl: props.callbackUrl })
        }
    })

    if (data) {
        return props.whenSignedIn(data)
    } else {
        return null
    }
}
