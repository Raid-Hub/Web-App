"use client"

import {
    ChartBarBig,
    ChartBarDecreasing,
    ChartNoAxesColumnDecreasing,
    ChartNoAxesCombined,
    ChartSpline,
    HeartHandshake,
    Hourglass,
    Users,
    type LucideIcon
} from "lucide-react"
import Link from "next/link"
import { Button } from "~/shad/button"

const navLinks: { title: string; href: string; icon: LucideIcon }[] = [
    { title: "Clans", href: "/clans", icon: Users },
    {
        title: "WF Rankings",
        href: "/leaderboards/individual/global/world-first-rankings",
        icon: ChartNoAxesColumnDecreasing
    },
    { title: "Weapon Meta", href: "/analytics/weapon-meta", icon: ChartNoAxesCombined },
    { title: "Population", href: "/analytics/player-population", icon: ChartSpline },
    {
        title: "Full Clears",
        href: "/leaderboards/individual/global/full-clears",
        icon: ChartBarBig
    },
    {
        title: "Clears",
        href: "/leaderboards/individual/global/clears",
        icon: ChartBarDecreasing
    },
    {
        title: "Sherpas",
        href: "/leaderboards/individual/global/sherpas",
        icon: HeartHandshake
    },
    {
        title: "In Raid Time",
        href: "/leaderboards/individual/global/in-raid-time",
        icon: Hourglass
    }
]

export const HomeQuickLinks = ({ className }: { className?: string }) => {
    return (
        <nav aria-label="Quick access" className={className}>
            <ul className="flex flex-wrap gap-2">
                {navLinks.map(link => (
                    <li key={link.href}>
                        <Button variant="outline" size="sm" asChild>
                            <Link href={link.href}>
                                <link.icon />
                                {link.title}
                            </Link>
                        </Button>
                    </li>
                ))}
            </ul>
        </nav>
    )
}
