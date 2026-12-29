"use client"

import { ArrowLeft } from "lucide-react"
import { useRouter } from "next/navigation"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { useCanGoBack } from "~/hooks/util/useCanGoBack"
import common from "~/messages/en/common.json"
import { Button } from "~/shad/button"

export const BackButton = ({ className }: { className?: string }) => {
    const router = useRouter()
    const canGoBack = useCanGoBack()
    const { t } = useTranslations("common", common)

    if (!canGoBack) return null

    return (
        <div className={className}>
            <Button variant="outline" size="sm" onClick={() => router.back()}>
                <ArrowLeft />
                {t("back")}
            </Button>
        </div>
    )
}
