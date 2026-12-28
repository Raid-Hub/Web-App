"use client" // Error components must be Client Components

import * as Sentry from "@sentry/nextjs"
import { useParams, usePathname, useSearchParams } from "next/navigation"
import { useEffect } from "react"
import { PageWrapper } from "~/components/PageWrapper"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import errors from "~/messages/en/errors.json"
import { Button } from "~/shad/button"
import { PageHeader } from "~/shad/page-header"
import { type ErrorBoundaryProps } from "~/types/generic"

export default function ErrorBoundary({ error, reset }: ErrorBoundaryProps) {
    const { t } = useTranslations("errors", errors)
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
                label={t("errorPage.label")}
                title={t("errorPage.title")}
                actions={
                    <div className="flex items-center gap-2">
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={
                                // Attempt to recover by trying to re-render the segment
                                () => reset()
                            }>
                            {t("errorPage.tryAgain")}
                        </Button>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => window.location.reload()}>
                            {t("errorPage.hardReload")}
                        </Button>
                    </div>
                }
            />
            <pre className="border-line text-subtle overflow-x-auto rounded-md border p-3 text-xs">
                {JSON.stringify(error, null, 2)}
            </pre>
        </PageWrapper>
    )
}
