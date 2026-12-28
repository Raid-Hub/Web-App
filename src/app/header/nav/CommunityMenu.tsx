"use client"

import { ChartNoAxesCombined, ChartSpline, CircleHelp } from "lucide-react"
import { CloudflareStaticImage } from "~/components/CloudflareImage"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import header from "~/messages/en/header.json"
import { MenuArtLink } from "./MenuArtLink"
import { MenuLinkList, type MenuLink } from "./MenuLinkList"

const links: MenuLink[] = [
    {
        title: "community.weaponMeta",
        description: "community.weaponMetaDescription",
        href: "/analytics/weapon-meta",
        icon: ChartNoAxesCombined
    },
    {
        title: "community.population",
        description: "community.populationDescription",
        href: "/analytics/player-population",
        icon: ChartSpline
    },
    {
        title: "community.faq",
        description: "community.faqDescription",
        href: "/faq",
        icon: CircleHelp
    }
]

export const CommunityMenu = () => {
    const { t } = useTranslations("header", header)

    return (
        <div className="grid gap-3 lg:grid-cols-2">
            <MenuArtLink
                href="/clans"
                title={t("community.clans")}
                description={t("community.clansDescription")}>
                <CloudflareStaticImage
                    cloudflareId="raidhubCitySplash"
                    fill
                    sizes="(min-width: 1024px) 480px, 100vw"
                    className="object-cover"
                />
            </MenuArtLink>
            <MenuLinkList links={links} />
        </div>
    )
}
