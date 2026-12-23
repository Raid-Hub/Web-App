"use client"

import { useEffect } from "react"
import { PageWrapper } from "~/components/PageWrapper"
import { captureClientException } from "~/lib/sentry/capture"
import { Button } from "~/shad/button"
import { PageHeader } from "~/shad/page-header"
import "./global.css"

export default function GlobalError({
    error,
    reset
}: {
    error: Error & { digest?: string }
    reset: () => void
}) {
    useEffect(() => {
        console.error(error)
        captureClientException(error, {
            tags: { capture_source: "global-error" },
            extra: {
                digest: error.digest ?? null,
                app_version: process.env.APP_VERSION ?? null
            }
        })
    }, [error])

    return (
        <html className="dark">
            <body className="bg-background text-foreground m-0 font-[Manrope,sans-serif]">
                <PageWrapper>
                    <PageHeader
                        label="Error"
                        title="Something went wrong!"
                        actions={
                            <Button variant="outline" size="sm" onClick={() => reset()}>
                                Try again
                            </Button>
                        }
                    />
                </PageWrapper>
            </body>
        </html>
    )
}
