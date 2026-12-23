"use client"

import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { cn } from "~/lib/tw"
import players from "~/messages/en/pgcr-players.json"
import { Badge } from "~/shad/badge"

const variants = {
    mvp: { title: "badge.mvp", description: "badge.mvpDescription", tone: "yellow" },
    sherpa: { title: "badge.sherpa", description: "badge.sherpaDescription", tone: "grey" },
    firstClear: {
        title: "badge.firstClear",
        description: "badge.firstClearDescription",
        tone: "green"
    },
    dnf: { title: "badge.dnf", description: "badge.dnfDescription", tone: "grey" }
} as const satisfies Record<
    string,
    { title: keyof typeof players; description: keyof typeof players; tone: string }
>

interface PlayerBadgeProps {
    variant: keyof typeof variants
    titleOverride?: string
    className?: string
}
export const PlayerBadge = ({ variant, className, titleOverride }: PlayerBadgeProps) => {
    const { t } = useTranslations("pgcr-players", players)
    const { title, description, tone } = variants[variant]
    return (
        <Badge variant={tone} title={t(description)} className={cn(className)}>
            {titleOverride ?? t(title)}
        </Badge>
    )
}
