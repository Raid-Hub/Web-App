"use client"

import { HomeLogo } from "~/components/home/HomeLogo"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import search from "~/messages/en/search.json"

export function SearchHeading() {
    const { t } = useTranslations("search", search)

    return (
        <h1 className="flex flex-col items-center gap-1">
            <HomeLogo />{" "}
            <span className="text-subtle text-sm font-semibold tracking-[0.4em] uppercase">
                {t("pageHeading")}
            </span>
        </h1>
    )
}
