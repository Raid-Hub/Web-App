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
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import home from "~/messages/en/home.json"
import { SectionHeading } from "./SectionHeading"
import { SlotLink } from "./SlotLink"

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

export const HomeQuickLinks = () => {
    const { t } = useTranslations("home", home)

    return (
        <nav
            aria-label={t("quickLinks.label")}
            className="grid gap-x-4 gap-y-8 xl:grid-cols-[5fr_3fr]">
            {navGroups.map(group => (
                <section key={group.label} aria-labelledby={group.label} className="flex flex-col">
                    <SectionHeading id={group.label}>{t(group.label)}</SectionHeading>
                    <ul className="flex grow flex-wrap gap-2">
                        {group.links.map(link => (
                            <li key={link.href} className="grow basis-36">
                                <SlotLink
                                    href={link.href}
                                    className="select-frame h-full flex-col items-start justify-between gap-3 p-3">
                                    <link.icon
                                        aria-hidden
                                        className="text-muted-foreground size-5"
                                    />
                                    {t(link.title)}
                                </SlotLink>
                            </li>
                        ))}
                    </ul>
                </section>
            ))}
        </nav>
    )
}
