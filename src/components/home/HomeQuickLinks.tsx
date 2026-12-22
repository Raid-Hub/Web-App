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
import { cn } from "~/lib/tw"
import { Button } from "~/shad/button"

type QuickLink = { title: string; href: string; icon: LucideIcon }

const navGroups: { label: string; links: QuickLink[] }[] = [
    {
        label: "Global leaderboards",
        links: [
            {
                title: "World First Rankings",
                href: "/leaderboards/individual/global/world-first-rankings",
                icon: ChartNoAxesColumnDecreasing
            },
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
    },
    {
        label: "Community and stats",
        links: [
            { title: "Clans", href: "/clans", icon: Users },
            { title: "Weapon Meta", href: "/analytics/weapon-meta", icon: ChartNoAxesCombined },
            { title: "Player Population", href: "/analytics/player-population", icon: ChartSpline }
        ]
    }
]

export const HomeQuickLinks = ({ className }: { className?: string }) => {
    return (
        <nav
            aria-label="Quick access"
            className={cn("border-line divide-line flex flex-col divide-y border-t", className)}>
            {navGroups.map(group => (
                <div
                    key={group.label}
                    className="flex flex-col gap-1.5 py-3 sm:flex-row sm:items-center sm:gap-4">
                    <span className="text-subtle text-xs font-semibold tracking-wider whitespace-nowrap uppercase sm:w-44">
                        {group.label}
                    </span>
                    <ul className="flex flex-wrap gap-2">
                        {group.links.map(link => (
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
                </div>
            ))}
        </nav>
    )
}
