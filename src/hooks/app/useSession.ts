"use client"

import { useContext, useEffect } from "react"
import {
    SessionContext,
    type SessionContextValue
} from "~/components/providers/session/SessionProvider"
import { AuthClient } from "~/lib/auth/AuthClient"

type UseSessionOptions<R extends boolean> = {
    required: R
    onUnauthenticated?: () => void
}

/**
 * Gives access to the logged in user's session data. With `required`, an unauthenticated visitor
 * is sent to sign in.
 */
export function useSession<R extends boolean>(
    options?: UseSessionOptions<R>
): SessionContextValue<R> {
    const ctx = useContext(SessionContext)

    const { required, onUnauthenticated } = options ?? {}

    const requiredAndNotLoading = required && ctx?.status === "unauthenticated"

    useEffect(() => {
        if (requiredAndNotLoading) {
            if (onUnauthenticated) onUnauthenticated()
            else AuthClient.signIn()
        }
    }, [requiredAndNotLoading, onUnauthenticated])

    if (!ctx) {
        return {
            data: null,
            status: "loading",
            update: () => {
                throw new Error("Cannot update session when it is not loaded")
            }
        }
    }

    if (requiredAndNotLoading) {
        return {
            data: ctx.data,
            update: ctx.update,
            status: "loading"
        }
    }

    return ctx as SessionContextValue<R>
}
