"use client"

import { ChartBarBig, ChartBarDecreasing, HeartHandshake, Hourglass } from "lucide-react"
import { CloudflareStaticImage } from "~/components/CloudflareImage"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import header from "~/messages/en/header.json"
import { MenuArtLink } from "./MenuArtLink"
import { MenuLinkList, type MenuLink } from "./MenuLinkList"

const links: MenuLink[] = [
    {
        title: "leaderboards.fullClears",
        description: "leaderboards.fullClearsDescription",
        href: "/leaderboards/individual/global/full-clears",
        icon: ChartBarBig
    },
    {
        title: "leaderboards.clears",
        description: "leaderboards.clearsDescription",
        href: "/leaderboards/individual/global/clears",
        icon: ChartBarDecreasing
    },
    {
        title: "leaderboards.sherpas",
        description: "leaderboards.sherpasDescription",
        href: "/leaderboards/individual/global/sherpas",
        icon: HeartHandshake
    },
    {
        title: "leaderboards.inRaidTime",
        description: "leaderboards.inRaidTimeDescription",
        href: "/leaderboards/individual/global/in-raid-time",
        icon: Hourglass
    }
]

export const LeaderboardsMenu = () => {
    const { t } = useTranslations("header", header)

    return (
        <div className="grid gap-3 lg:grid-cols-2">
            <MenuArtLink
                href="/leaderboards/individual/global/world-first-rankings"
                title={t("leaderboards.worldFirstRankings")}
                description={t("leaderboards.worldFirstRankingsDescription")}>
                <CloudflareStaticImage
                    cloudflareId="worldFirstSplash"
                    fill
                    sizes="(min-width: 1024px) 480px, 100vw"
                    className="object-cover"
                />
            </MenuArtLink>
            <MenuLinkList links={links} />
        </div>
    )
}
