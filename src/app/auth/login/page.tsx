"use client"

import { useSearchParams } from "next/navigation"
import { z } from "zod"
import { PageWrapper } from "~/components/PageWrapper"
import { AuthClient } from "~/lib/auth/AuthClient"
import { Alert } from "~/shad/alert"
import { Button } from "~/shad/button"
import { PageHeader } from "~/shad/page-header"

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
            <PageWrapper>
                <PageHeader
                    label="Account"
                    title="Log in"
                    description="Sign in with your Bungie account."
                />
                {error ? (
                    <Alert variant="error">{`Error: ${error}`}</Alert>
                ) : (
                    <Button
                        onClick={() =>
                            AuthClient.signIn({
                                callbackUrl: callbackUrl.success ? callbackUrl.data : undefined
                            })
                        }>
                        Log In
                    </Button>
                )}
            </PageWrapper>
        </main>
    )
}
