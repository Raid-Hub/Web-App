"use client"

import { type ReactNode } from "react"
import { AuthClient } from "~/lib/auth/AuthClient"

export const SignOut = (): ReactNode => {
    void AuthClient.signOut({ callbackUrl: "/" })

    return null
}
