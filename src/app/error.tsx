"use client" // Error components must be Client Components

import * as Sentry from "@sentry/nextjs"
import { useParams, usePathname, useSearchParams } from "next/navigation"
import { useEffect } from "react"
import { PageWrapper } from "~/components/PageWrapper"
import { Button } from "~/shad/button"
import { PageHeader } from "~/shad/page-header"
import { type ErrorBoundaryProps } from "~/types/generic"

export default function ErrorBoundary({ error, reset }: ErrorBoundaryProps) {
    const pathname = usePathname()
    const params = useParams()
    const searchParams = useSearchParams()

    useEffect(() => {
        const err = {
            next: {
                pathname,
                params,
                searchParams: searchParams.toString()
            },
            error: {
                className: error.constructor.name,
                message: error.message,
                stack: error.stack
            }
        }
        console.error(err)
        Sentry.captureException(error, {
            extra: {
                pathname,
                params,
                searchParams: searchParams.toString()
            }
        })
    }, [error, params, pathname, searchParams])

    return (
        <PageWrapper>
            <PageHeader
                label="Error"
                title="Something went wrong!"
                actions={
                    <div className="flex items-center gap-2">
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={
                                // Attempt to recover by trying to re-render the segment
                                () => reset()
                            }>
                            Try again
                        </Button>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => window.location.reload()}>
                            Hard reload
                        </Button>
                    </div>
                }
            />
            <pre className="border-line text-subtle overflow-x-auto border p-3 text-xs">
                {JSON.stringify(error, null, 2)}
            </pre>
        </PageWrapper>
    )
}
