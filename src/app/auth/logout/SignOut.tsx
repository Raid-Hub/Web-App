"use client"

import { signOut } from "next-auth/react"
import { useEffect, type ReactNode } from "react"

export const SignOut = (): ReactNode => {
    useEffect(() => {
        void signOut({ callbackUrl: "/" })
    }, [])

    return null
}
