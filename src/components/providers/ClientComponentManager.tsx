"use client"

import { LazyMotion } from "framer-motion"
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

    return (
        <LazyMotion
            features={async () => import("framer-motion").then(module => module.domAnimation)}
            strict>
            {props.children}
        </LazyMotion>
    )
}
