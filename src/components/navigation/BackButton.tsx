"use client"

import { ArrowLeft } from "lucide-react"
import { useRouter } from "next/navigation"
import { useLocale } from "~/components/providers/LocaleManager"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { useCanGoBack } from "~/hooks/util/useCanGoBack"
import common from "~/messages/en/common.json"
import { Button } from "~/shad/button"

export const BackButton = ({ className }: { className?: string }) => {
    const router = useRouter()
    const canGoBack = useCanGoBack()
    const { device } = useLocale()
    const { t } = useTranslations("common", common)

    if (!canGoBack) return null

    return (
        <div className={className}>
            <Button variant="outline" size="sm" onClick={() => router.back()}>
                <ArrowLeft />
                {t("back")}
                <kbd
                    aria-hidden
                    className="bg-raise text-muted-foreground hidden px-1.5 py-0.5 text-xs font-medium md:inline">
                    {device.isApple ? "⌘ ←" : "Alt ←"}
                </kbd>
            </Button>
        </div>
    )
}
