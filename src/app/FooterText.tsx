"use client"

import Link from "next/link"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"

export const FooterCredits = () => {
    const { rich } = useTranslations()
    return (
        <p>
            {rich("footer.developedBy", {
                author: (
                    <Link href={`/newo`} className="font-extrabold uppercase">
                        {"Newo"}
                    </Link>
                )
            })}
        </p>
    )
}

export const FooterLegalLinks = () => {
    const { t } = useTranslations()
    return (
        <div className="flex items-center justify-center gap-2">
            <Link href="/faq">{t("footer.faq")}</Link>
            <Link href="/privacy">{t("footer.privacy")}</Link>
            <Link href="/terms">{t("footer.terms")}</Link>
        </div>
    )
}
