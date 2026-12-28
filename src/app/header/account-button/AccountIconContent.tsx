"use client"

import { CircleUserRound } from "lucide-react"
import Image from "next/image"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { useSession } from "~/hooks/app/useSession"
import header from "~/messages/en/header.json"

export const AccountIconContent = () => {
    const { t } = useTranslations("header", header)
    const { data: session } = useSession()

    const icon = session?.user.image
    if (!icon) return <CircleUserRound className="size-5" />

    return <Image src={icon} alt={t("profileImageAlt")} unoptimized width={32} height={32} />
}
