"use client"

import { useRouter } from "next/navigation"
import { useEffect, type ReactNode } from "react"
import "~/lib/polyfills"

// General manager for client-side tools
export const ClientComponentManager = (props: { children: ReactNode }) => {
    const router = useRouter()
    useEffect(() => {
        // eslint-disable-next-line @typescript-eslint/no-empty-function
        router.prefetch = () => {}
    }, [router])

    return props.children
}
