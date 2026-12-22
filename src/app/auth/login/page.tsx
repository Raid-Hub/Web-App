"use client"

import { useSearchParams } from "next/navigation"
import { z } from "zod"
import { AuthClient } from "~/lib/auth/AuthClient"

export default function Page() {
    const query = useSearchParams()

    const callbackUrl = z
        .string()
        .url()
        .transform(cb => (cb === "/login" ? "" : cb))
        .default("")
        .safeParse(query.get("callbackUrl"))

    const error = query.get("error")

    return (
        <main>
            {error ? (
                <h2>{`Error: ${error}`}</h2>
            ) : (
                <button
                    onClick={() =>
                        AuthClient.signIn({
                            callbackUrl: callbackUrl.success ? callbackUrl.data : undefined
                        })
                    }>
                    Log In
                </button>
            )}
        </main>
    )
}
