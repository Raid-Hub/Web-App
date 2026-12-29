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
import Link from "~/components/Link"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { cn } from "~/lib/tw"
import home from "~/messages/en/home.json"
import { Button } from "~/shad/button"

type HomeKey = keyof typeof home

type QuickLink = { title: HomeKey; href: string; icon: LucideIcon }

const navGroups: { label: HomeKey; links: QuickLink[] }[] = [
    {
        label: "quickLinks.globalLeaderboards",
        links: [
            {
                title: "quickLinks.worldFirstRankings",
                href: "/leaderboards/individual/global/world-first-rankings",
                icon: ChartNoAxesColumnDecreasing
            },
            {
                title: "quickLinks.fullClears",
                href: "/leaderboards/individual/global/full-clears",
                icon: ChartBarBig
            },
            {
                title: "quickLinks.clears",
                href: "/leaderboards/individual/global/clears",
                icon: ChartBarDecreasing
            },
            {
                title: "quickLinks.sherpas",
                href: "/leaderboards/individual/global/sherpas",
                icon: HeartHandshake
            },
            {
                title: "quickLinks.inRaidTime",
                href: "/leaderboards/individual/global/in-raid-time",
                icon: Hourglass
            }
        ]
    },
    {
        label: "quickLinks.communityAndStats",
        links: [
            { title: "quickLinks.clans", href: "/clans", icon: Users },
            {
                title: "quickLinks.weaponMeta",
                href: "/analytics/weapon-meta",
                icon: ChartNoAxesCombined
            },
            {
                title: "quickLinks.playerPopulation",
                href: "/analytics/player-population",
                icon: ChartSpline
            }
        ]
    }
]

export const HomeQuickLinks = ({ className }: { className?: string }) => {
    const { t } = useTranslations("home", home)

    return (
        <nav
            aria-labelledby="home-quick-links"
            className={cn("border-line divide-line flex flex-col divide-y border-t", className)}>
            <span id="home-quick-links" className="sr-only">
                {t("quickLinks.label")}
            </span>
            {navGroups.map(group => (
                <div
                    key={group.label}
                    className="flex flex-col gap-1.5 py-3 sm:flex-row sm:items-center sm:gap-4">
                    <span className="text-subtle text-xs font-semibold tracking-wider whitespace-nowrap uppercase sm:w-44">
                        {t(group.label)}
                    </span>
                    <ul className="flex flex-wrap gap-2">
                        {group.links.map(link => (
                            <li key={link.href}>
                                <Button variant="outline" size="sm" asChild>
                                    <Link href={link.href}>
                                        <link.icon />
                                        {t(link.title)}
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
