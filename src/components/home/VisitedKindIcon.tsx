import { ChartSpline, Layers, Swords, Trophy, User, Users, type LucideIcon } from "lucide-react"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { type MessageKey } from "~/lib/i18n/translator"
import { type VisitedKind } from "~/lib/storage/recentlyVisited"
import { cn } from "~/lib/tw"

const ICONS: Record<VisitedKind, LucideIcon> = {
    player: User,
    activity: Swords,
    clan: Users,
    multi: Layers,
    board: Trophy,
    stats: ChartSpline
}

const LABEL_KEYS: Record<VisitedKind, MessageKey> = {
    player: "home.recentlyVisited.kindPlayer",
    activity: "home.recentlyVisited.kindActivity",
    clan: "home.recentlyVisited.kindClan",
    multi: "home.recentlyVisited.kindMulti",
    board: "home.recentlyVisited.kindBoard",
    stats: "home.recentlyVisited.kindStats"
}

export const VisitedKindIcon = ({ kind, className }: { kind: VisitedKind; className?: string }) => {
    const { t } = useTranslations()
    const Icon = ICONS[kind]
    return (
        <>
            <Icon aria-hidden className={cn("text-subtle size-4 shrink-0", className)} />
            <span className="sr-only">{t(LABEL_KEYS[kind])}</span>
        </>
    )
}
