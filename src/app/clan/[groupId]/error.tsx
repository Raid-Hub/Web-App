"use client"

import * as Sentry from "@sentry/nextjs"
import { useEffect } from "react"
import { PageWrapper } from "~/components/PageWrapper"
import { BungiePlatformError } from "~/models/BungieAPIError"
import { Button } from "~/shad/button"
import { PageHeader } from "~/shad/page-header"
import { type ErrorBoundaryProps } from "~/types/generic"

export default function ClanErrorBoundary({ error, reset }: ErrorBoundaryProps) {
    useEffect(() => {
        console.error(error)
        Sentry.captureException(error, { tags: { error_boundary: "clan" } })
    }, [error])

    return (
        <PageWrapper>
            <PageHeader
                label="Clan"
                title={
                    error instanceof BungiePlatformError ? error.message : "Something went wrong!"
                }
                actions={
                    <Button variant="outline" onClick={() => reset()}>
                        Try again
                    </Button>
                }
            />
        </PageWrapper>
    )
}
