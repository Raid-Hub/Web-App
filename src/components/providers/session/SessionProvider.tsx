"use client"

import { createContext, useCallback, useEffect, useMemo, useState, type ReactNode } from "react"
import { type Session } from "~/lib/auth/session"

export type SessionContextValue<R extends boolean = false> = R extends true
    ?
          | { update: () => Promise<Session | null>; data: Session; status: "authenticated" }
          | { update: () => Promise<Session | null>; data: null; status: "loading" }
    :
          | { update: () => Promise<Session | null>; data: Session; status: "authenticated" }
          | {
                update: () => Promise<Session | null>
                data: null
                status: "unauthenticated" | "loading"
            }

export const SessionContext = createContext<SessionContextValue | undefined>(undefined)

/** Loads the session from the website's session endpoint and refetches it on an interval in seconds. */
export function SessionProvider(props: { refetchInterval: number; children: ReactNode }) {
    const [session, setSession] = useState<Session | null | undefined>(undefined)

    const update = useCallback(async () => {
        try {
            const res = await fetch("/api/auth/session", { cache: "no-store" })
            const next = res.ok ? ((await res.json()) as Session | null) : null
            setSession(next)
            return next
        } catch (err) {
            console.error("Failed to load the session", err)
            return null
        }
    }, [])

    useEffect(() => {
        void update()
    }, [update])

    useEffect(() => {
        if (props.refetchInterval <= 0) return
        const id = setInterval(() => void update(), props.refetchInterval * 1000)
        return () => clearInterval(id)
    }, [props.refetchInterval, update])

    const value = useMemo((): SessionContextValue => {
        if (session === undefined) return { data: null, status: "loading", update }
        if (session === null) return { data: null, status: "unauthenticated", update }
        return { data: session, status: "authenticated", update }
    }, [session, update])

    return <SessionContext.Provider value={value}>{props.children}</SessionContext.Provider>
}
