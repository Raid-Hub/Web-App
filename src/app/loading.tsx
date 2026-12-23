"use client"

import { PageWrapper } from "~/components/PageWrapper"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import common from "~/messages/en/common.json"
import { Skeleton } from "~/shad/skeleton"

export default function LoadingSuspense() {
    const { t } = useTranslations("common", common)
    return (
        <PageWrapper>
            <div role="status" aria-label={t("loading")} className="flex flex-col gap-6">
                <div className="flex flex-col gap-2">
                    <Skeleton className="h-4 w-20" />
                    <Skeleton className="h-8 w-64" />
                </div>
                <Skeleton className="h-64 w-full" />
            </div>
        </PageWrapper>
    )
}
