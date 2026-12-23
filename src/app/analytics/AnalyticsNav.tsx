"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "~/lib/tw"

export const AnalyticsNav = () => {
    const pathname = usePathname()
    const linkClass = (href: string) =>
        cn(
            "text-subtle hover:text-foreground -mb-px border-b-2 border-transparent pb-2.5 text-sm font-semibold transition-colors",
            pathname === href && "border-foreground text-foreground"
        )

    return (
        <nav className="border-line mb-6 flex items-center justify-start gap-6 border-b">
            <Link href="/analytics/weapon-meta" className={linkClass("/analytics/weapon-meta")}>
                Weapon Meta
            </Link>
            <Link
                href="/analytics/player-population"
                className={linkClass("/analytics/player-population")}>
                Player Population
            </Link>
        </nav>
    )
}
