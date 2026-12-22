"use client"

import { Castle, Gem, Globe, Swords } from "lucide-react"
import { type ReactNode } from "react"
import { usePageProps } from "~/components/PageWrapper"
import { useSocialConnections } from "~/hooks/profile/useSocialConnections"
import { type ProfileProps } from "~/lib/profile/types"
import { cn } from "~/lib/tw"
import { Button } from "~/shad/button"

const memTypeToString: Record<number, string> = {
    1: "xb",
    2: "psn",
    3: "pc",
    5: "stadia",
    6: "epic"
}

const iconColor = {
    Twitter: "text-social-twitter",
    Discord: "text-social-discord",
    YouTube: "text-social-youtube",
    Twitch: "text-social-twitch",
    Speedrun: "text-status-success",
    "Dungeon Report": "text-social-dungeon",
    "Trials Report": "text-social-trials",
    "Emblem Report": "text-social-emblem",
    "Bungie.net": "text-social-bungie"
} as const

type LinkItem = {
    label: string
    title: string
    href: string | null
    icon: ReactNode
    color: keyof typeof iconColor
}

const iconClass = "size-5"

export const ProfileLinks = ({ className }: { className?: string }) => {
    const props = usePageProps<ProfileProps>()
    const socials = useSocialConnections() ?? []

    const membershipTypeS =
        memTypeToString[props.destinyMembershipType] ?? props.destinyMembershipType

    const socialItems: LinkItem[] = socials.map(({ Icon, displayName, url, label }) => ({
        label,
        title: `${label}: ${displayName}`,
        href: url,
        icon: <Icon className={iconClass} aria-hidden />,
        color: label
    }))

    const communityItems: LinkItem[] = [
        {
            label: "Dungeon Report",
            title: "Dungeon Report",
            href: `https://dungeon.report/${membershipTypeS}/${props.destinyMembershipId}`,
            icon: <Castle className={iconClass} aria-hidden />,
            color: "Dungeon Report"
        },
        {
            label: "Trials Report",
            title: "Trials Report",
            href: `https://trials.report/report/${props.destinyMembershipType}/${props.destinyMembershipId}`,
            icon: <Swords className={iconClass} aria-hidden />,
            color: "Trials Report"
        },
        {
            label: "Emblem Report",
            title: "Emblem Report",
            href: `https://emblem.report/p/${props.destinyMembershipType}/${props.destinyMembershipId}`,
            icon: <Gem className={iconClass} aria-hidden />,
            color: "Emblem Report"
        },
        {
            label: "Bungie.net",
            title: "Bungie.net",
            href: `https://www.bungie.net/7/en/User/Profile/${props.destinyMembershipType}/${props.destinyMembershipId}`,
            icon: <Globe className={iconClass} aria-hidden />,
            color: "Bungie.net"
        }
    ]

    return (
        <nav
            aria-label="Profile links"
            className={cn("flex flex-wrap items-center gap-1 md:justify-end", className)}>
            {[...socialItems, ...communityItems].map(item => {
                const className = cn(
                    "h-9 min-w-9 px-0 has-[>svg]:px-0 hover:opacity-80",
                    iconColor[item.color]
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
                            "inline-flex h-9 min-w-9 items-center justify-center",
                            iconColor[item.color]
                        )}>
                        {item.icon}
                    </span>
                )
            })}
        </nav>
    )
}
