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
import { Translated } from "~/components/providers/Translated"
import { type MessageKey } from "~/lib/i18n/translator"
import { cn } from "~/lib/tw"
import { Button } from "~/shad/button"

type QuickLink = { title: MessageKey; href: string; icon: LucideIcon }

const navGroups: { label: MessageKey; links: QuickLink[] }[] = [
    {
        label: "home.quickLinks.globalLeaderboards",
        links: [
            {
                title: "home.quickLinks.worldFirstRankings",
                href: "/leaderboards/individual/global/world-first-rankings",
                icon: ChartNoAxesColumnDecreasing
            },
            {
                title: "home.quickLinks.fullClears",
                href: "/leaderboards/individual/global/full-clears",
                icon: ChartBarBig
            },
            {
                title: "home.quickLinks.clears",
                href: "/leaderboards/individual/global/clears",
                icon: ChartBarDecreasing
            },
            {
                title: "home.quickLinks.sherpas",
                href: "/leaderboards/individual/global/sherpas",
                icon: HeartHandshake
            },
            {
                title: "home.quickLinks.inRaidTime",
                href: "/leaderboards/individual/global/in-raid-time",
                icon: Hourglass
            }
        ]
    },
    {
        label: "home.quickLinks.communityAndStats",
        links: [
            { title: "home.quickLinks.clans", href: "/clans", icon: Users },
            {
                title: "home.quickLinks.weaponMeta",
                href: "/analytics/weapon-meta",
                icon: ChartNoAxesCombined
            },
            {
                title: "home.quickLinks.playerPopulation",
                href: "/analytics/player-population",
                icon: ChartSpline
            }
        ]
    }
]

export const HomeQuickLinks = ({ className }: { className?: string }) => {
    return (
        <nav
            aria-labelledby="home-quick-links"
            className={cn("border-line divide-line flex flex-col divide-y border-t", className)}>
            <span id="home-quick-links" className="sr-only">
                <Translated messageKey="home.quickLinks.label" />
            </span>
            {navGroups.map(group => (
                <div
                    key={group.label}
                    className="flex flex-col gap-1.5 py-3 sm:flex-row sm:items-center sm:gap-4">
                    <span className="text-subtle text-xs font-semibold tracking-wider whitespace-nowrap uppercase sm:w-44">
                        <Translated messageKey={group.label} />
                    </span>
                    <ul className="flex flex-wrap gap-2">
                        {group.links.map(link => (
                            <li key={link.href}>
                                <Button variant="outline" size="sm" asChild>
                                    <Link href={link.href}>
                                        <link.icon />
                                        <Translated messageKey={link.title} />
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
