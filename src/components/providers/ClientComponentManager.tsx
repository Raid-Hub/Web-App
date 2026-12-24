"use client"

import { LazyMotion } from "framer-motion"
import { type ReactNode } from "react"
import "~/lib/polyfills"

// General manager for client-side tools
export const ClientComponentManager = (props: { children: ReactNode }) => {
    return (
        <LazyMotion
            features={async () => import("framer-motion").then(module => module.domAnimation)}
            strict>
            {props.children}
        </LazyMotion>
    )
}
