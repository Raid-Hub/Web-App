"use client"

import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import header from "~/messages/en/header.json"

export const HeaderLogo = () => {
    const { t } = useTranslations("header", header)
    return (
        <span className="flex items-center gap-3">
            <span
                role="img"
                aria-label={t("logoAlt")}
                className="from-logo size-8 bg-linear-to-b to-[color-mix(in_oklab,var(--logo),var(--raidhub)_40%)] mask-[url(/logo.png)] mask-contain lg:size-9"
            />
            <span className="text-xl font-extrabold tracking-tight whitespace-nowrap lg:text-2xl">
                Raid<span className="text-logo">Hub</span>
            </span>
        </span>
    )
}
