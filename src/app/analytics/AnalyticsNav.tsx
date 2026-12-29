"use client"

import { usePathname } from "next/navigation"
import Link from "~/components/Link"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { cn } from "~/lib/tw"
import analytics from "~/messages/en/analytics.json"

export const AnalyticsNav = () => {
    const pathname = usePathname()
    const { t } = useTranslations("analytics", analytics)
    const linkClass = (href: string) =>
        cn(
            "text-subtle hover:text-foreground -mb-px border-b-2 border-transparent pb-2.5 text-sm font-semibold transition-colors",
            pathname === href && "border-foreground text-foreground"
        )

    return (
        <nav className="border-line mb-6 flex items-center justify-start gap-6 border-b">
            <Link href="/analytics/weapon-meta" className={linkClass("/analytics/weapon-meta")}>
                {t("navWeaponMeta")}
            </Link>
            <Link
                href="/analytics/player-population"
                className={linkClass("/analytics/player-population")}>
                {t("navPlayerPopulation")}
            </Link>
        </nav>
    )
}
