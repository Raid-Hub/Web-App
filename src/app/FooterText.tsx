"use client"

import Link from "~/components/Link"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import footer from "~/messages/en/footer.json"

export const FooterCredits = () => {
    const { rich } = useTranslations("footer", footer)
    return (
        <p>
            {rich("developedBy", {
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
    const { t } = useTranslations("footer", footer)
    return (
        <div className="flex items-center justify-center gap-2">
            <Link href="/search">{t("search")}</Link>
            <Link href="/faq">{t("faq")}</Link>
            <Link href="/privacy">{t("privacy")}</Link>
            <Link href="/terms">{t("terms")}</Link>
        </div>
    )
}
