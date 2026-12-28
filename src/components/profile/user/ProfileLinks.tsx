"use client"

import { UserSearch } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { type ReactNode } from "react"
import { usePageProps } from "~/components/PageWrapper"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { useSession } from "~/hooks/app/useSession"
import { useSocialConnections } from "~/hooks/profile/useSocialConnections"
import { type ProfileProps } from "~/lib/profile/types"
import { cn } from "~/lib/tw"
import profileHeader from "~/messages/en/profile-header.json"
import { Button } from "~/shad/button"

const memTypeToString: Record<number, string> = {
    1: "xb",
    2: "psn",
    3: "pc",
    5: "stadia",
    6: "epic"
}

const iconColor = {
    Twitter: "text-social-twitter hover:text-social-twitter",
    Discord: "text-social-discord hover:text-social-discord",
    YouTube: "text-social-youtube hover:text-social-youtube",
    Twitch: "text-social-twitch hover:text-social-twitch",
    Speedrun: "text-status-success hover:text-status-success"
} as const

type LinkItem = {
    label: string
    title: string
    href: string | null
    icon: ReactNode
    color?: keyof typeof iconColor
}

const iconClass = "size-7"

const Logo = ({ src }: { src: string }) => (
    <Image src={src} alt="" width={28} height={28} unoptimized className="size-7" />
)

export const ProfileLinks = ({ className }: { className?: string }) => {
    const props = usePageProps<ProfileProps>()
    const { t } = useTranslations("profile-header", profileHeader)
    const socials = useSocialConnections() ?? []
    const { data: session } = useSession()

    const membershipTypeS =
        memTypeToString[props.destinyMembershipType] ?? props.destinyMembershipType

    const socialItems: LinkItem[] = socials.map(({ Icon, displayName, url, label }) => ({
        label,
        title: t("links.social", { label, name: displayName }),
        href: url,
        icon: <Icon className={iconClass} aria-hidden />,
        color: label
    }))

    const communityItems: LinkItem[] = [
        {
            label: "Dungeon Report",
            title: "Dungeon Report",
            href: `https://dungeon.report/${membershipTypeS}/${props.destinyMembershipId}`,
            icon: <Logo src="/logos/dungeon-report.png" />
        },
        {
            label: "Trials Report",
            title: "Trials Report",
            href: `https://trials.report/report/${props.destinyMembershipType}/${props.destinyMembershipId}`,
            icon: <Logo src="/logos/trials-osiris.png" />
        },
        {
            label: "Guardian Report",
            title: "Guardian Report",
            href: `https://guardian.report/?${new URLSearchParams({
                guardians: props.destinyMembershipId,
                referrer: "raidhub"
            }).toString()}`,
            icon: <Logo src="/logos/guardian-report.png" />
        },
        {
            label: "Emblem Report",
            title: "Emblem Report",
            href: `https://emblem.report/p/${props.destinyMembershipType}/${props.destinyMembershipId}`,
            icon: <Logo src="/logos/emblem-report.png" />
        },
        {
            label: "Bungie.net",
            title: "Bungie.net",
            href: `https://www.bungie.net/7/en/User/Profile/${props.destinyMembershipType}/${props.destinyMembershipId}`,
            icon: <Logo src="/logos/bungie.png" />
        }
    ]

    return (
        <nav
            aria-label={t("links.label")}
            className={cn(
                "flex flex-wrap items-center gap-0.5 md:justify-end md:gap-1",
                className
            )}>
            {session?.user.role === "ADMIN" && (
                <Button
                    variant="ghost"
                    className="h-10 min-w-9 px-0 has-[>svg]:px-0 md:h-11 md:min-w-11"
                    asChild>
                    <Link
                        href={`/admin/players/${props.destinyMembershipId}`}
                        title={t("links.standing")}
                        aria-label={t("links.standing")}>
                        <UserSearch className={iconClass} aria-hidden />
                    </Link>
                </Button>
            )}
            {[...socialItems, ...communityItems].map(item => {
                const className = cn(
                    "h-10 min-w-9 md:h-11 md:min-w-11 px-0 has-[>svg]:px-0 hover:opacity-80",
                    item.color && iconColor[item.color]
                )

                return item.href ? (
                    <Button key={item.label} variant="ghost" className={className} asChild>
                        <a
                            href={item.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            title={item.title}
                            aria-label={item.title}>
                            {item.icon}
                        </a>
                    </Button>
                ) : (
                    <span
                        key={item.label}
                        role="img"
                        title={item.title}
                        aria-label={item.title}
                        className={cn(
                            "inline-flex h-10 min-w-10 items-center justify-center md:h-11 md:min-w-11",
                            item.color && iconColor[item.color]
                        )}>
                        {item.icon}
                    </span>
                )
            })}
        </nav>
    )
}
