"use client"

import * as Sentry from "@sentry/nextjs"
import { useEffect } from "react"
import { PageWrapper } from "~/components/PageWrapper"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import clan from "~/messages/en/clan.json"
import { BungiePlatformError } from "~/models/BungieAPIError"
import { Button } from "~/shad/button"
import { PageHeader } from "~/shad/page-header"
import { type ErrorBoundaryProps } from "~/types/generic"

export default function ClanErrorBoundary({ error, reset }: ErrorBoundaryProps) {
    const { t } = useTranslations("clan", clan)

    useEffect(() => {
        console.error(error)
        Sentry.captureException(error, { tags: { error_boundary: "clan" } })
    }, [error])

    return (
        <PageWrapper>
            <PageHeader
                label={t("label")}
                title={error instanceof BungiePlatformError ? error.message : t("error.title")}
                actions={
                    <Button variant="outline" onClick={() => reset()}>
                        {t("error.tryAgain")}
                    </Button>
                }
            />
        </PageWrapper>
    )
}
