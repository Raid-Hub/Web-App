"use client"

import { useEffect, type ReactNode } from "react"
import { AuthClient } from "~/lib/auth/AuthClient"

export const SignOut = (): ReactNode => {
    useEffect(() => {
        void AuthClient.signOut({ callbackUrl: "/" })
    }, [])

    return null
}
