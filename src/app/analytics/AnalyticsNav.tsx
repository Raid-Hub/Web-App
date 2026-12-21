"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "~/lib/tw"

export const AnalyticsNav = () => {
    const pathname = usePathname()
    const linkClass = (href: string) =>
        cn(
            "border border-line-medium px-4 py-2 text-fg-primary",
            pathname === href && "bg-brand-dim"
        )

    return (
        <nav className="flex items-center justify-start gap-0 p-2">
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
