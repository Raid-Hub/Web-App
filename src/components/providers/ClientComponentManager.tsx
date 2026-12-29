"use client"

import { type ReactNode } from "react"
import "~/lib/polyfills"

// General manager for client-side tools
export const ClientComponentManager = (props: { children: ReactNode }) => {
    return props.children
}
