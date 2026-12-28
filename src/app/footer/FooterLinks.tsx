"use client"

import { ArrowUpRight } from "lucide-react"
import Link from "next/link"
import { type ReactNode } from "react"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import footer from "~/messages/en/footer.json"
import header from "~/messages/en/header.json"

export const FooterLinks = () => {
    const { t } = useTranslations("footer", footer)
    const { t: tHeader } = useTranslations("header", header)

    return (
        <nav
            aria-label={t("label")}
            className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-[repeat(4,auto)] sm:justify-between">
            <FooterColumn title={tHeader("nav.leaderboards")}>
                <FooterLink href="/leaderboards/individual/global/world-first-rankings">
                    {tHeader("leaderboards.worldFirstRankings")}
                </FooterLink>
                <FooterLink href="/leaderboards/individual/global/full-clears">
                    {tHeader("leaderboards.fullClears")}
                </FooterLink>
                <FooterLink href="/leaderboards/individual/global/clears">
                    {tHeader("leaderboards.clears")}
                </FooterLink>
                <FooterLink href="/leaderboards/individual/global/sherpas">
                    {tHeader("leaderboards.sherpas")}
                </FooterLink>
                <FooterLink href="/leaderboards/individual/global/in-raid-time">
                    {tHeader("leaderboards.inRaidTime")}
                </FooterLink>
            </FooterColumn>
            <FooterColumn title={tHeader("nav.community")}>
                <FooterLink href="/search">{t("playerSearch")}</FooterLink>
                <FooterLink href="/clans">{tHeader("community.clans")}</FooterLink>
                <FooterLink href="/analytics/weapon-meta">
                    {tHeader("community.weaponMeta")}
                </FooterLink>
                <FooterLink href="/analytics/player-population">
                    {tHeader("community.population")}
                </FooterLink>
            </FooterColumn>
            <FooterColumn title={t("support")}>
                <FooterLink href="/faq">{t("faq")}</FooterLink>
                <FooterLink href="mailto:admin@raidhub.io">{t("email")}</FooterLink>
                <FooterLink href="https://ko-fi.com/raidhub">{t("kofi")}</FooterLink>
                <FooterLink href="https://github.com/Raid-Hub">GitHub</FooterLink>
                <FooterLink href="https://www.twitter.com/raidhubio">Twitter</FooterLink>
            </FooterColumn>
            <FooterColumn title={t("legal")}>
                <FooterLink href="/privacy">{t("privacy")}</FooterLink>
                <FooterLink href="/terms">{t("terms")}</FooterLink>
            </FooterColumn>
        </nav>
    )
}

const FooterColumn = (props: { title: string; children: ReactNode }) => (
    <div>
        <h2 className="mb-3 font-semibold">{props.title}</h2>
        <ul className="space-y-1">{props.children}</ul>
    </div>
)

const FooterLink = (props: { href: string; children: ReactNode }) => {
    const isExternal = props.href.startsWith("https://")

    return (
        <li>
            <Link
                href={props.href}
                target={isExternal ? "_blank" : undefined}
                rel={isExternal ? "noopener noreferrer" : undefined}
                className="text-muted-foreground hover:text-foreground focus-visible:ring-ring inline-flex items-center gap-1 py-1 transition-colors outline-none focus-visible:ring-2">
                {props.children}
                {isExternal && <ArrowUpRight aria-hidden className="text-subtle size-3.5" />}
            </Link>
        </li>
    )
}
