"use client"

import Image from "next/image"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import header from "~/messages/en/header.json"

export const HeaderLogo = () => {
    const { t } = useTranslations("header", header)
    return (
        <div className="flex items-center justify-center gap-4 p-[0.2rem]">
            <Image src="/logo.png" alt={t("logoAlt")} width={35} height={35} unoptimized />
            <span className="font-['Inter',sans-serif] text-[1.25rem] font-extrabold tracking-[2px] whitespace-nowrap text-white uppercase max-md:hidden">
                Raid<span className="text-logo">Hub</span>
            </span>
        </div>
    )
}
