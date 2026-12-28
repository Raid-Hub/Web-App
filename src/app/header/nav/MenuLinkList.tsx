"use client"

import { type LucideIcon } from "lucide-react"
import Link from "next/link"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import header from "~/messages/en/header.json"

type HeaderKey = keyof typeof header

export type MenuLink = {
    title: HeaderKey
    description: HeaderKey
    href: string
    icon: LucideIcon
}

export const MenuLinkList = (props: { links: MenuLink[] }) => {
    const { t } = useTranslations("header", header)

    return (
        <ul className="flex flex-col justify-between gap-1">
            {props.links.map(link => (
                <li key={link.href}>
                    <Link
                        href={link.href}
                        className="group hover:bg-foreground hover:text-background focus-visible:bg-foreground focus-visible:text-background flex items-center gap-3 rounded-md p-2 outline-none">
                        <span className="bg-accent text-foreground group-hover:bg-background group-focus-visible:bg-background flex size-10 shrink-0 items-center justify-center rounded-sm">
                            <link.icon aria-hidden className="size-5" />
                        </span>
                        <span className="min-w-0">
                            <span className="block text-[0.9375rem] font-semibold">
                                {t(link.title)}
                            </span>
                            <span className="text-muted-foreground group-hover:text-background/80 group-focus-visible:text-background/80 block text-sm">
                                {t(link.description)}
                            </span>
                        </span>
                    </Link>
                </li>
            ))}
        </ul>
    )
}
