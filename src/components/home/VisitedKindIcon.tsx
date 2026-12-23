import { ChartSpline, Layers, Swords, Trophy, User, Users, type LucideIcon } from "lucide-react"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { type VisitedKind } from "~/lib/storage/recentlyVisited"
import { cn } from "~/lib/tw"
import recentlyVisited from "~/messages/en/recently-visited.json"

const ICONS: Record<VisitedKind, LucideIcon> = {
    player: User,
    activity: Swords,
    clan: Users,
    multi: Layers,
    board: Trophy,
    stats: ChartSpline
}

const LABEL_KEYS: Record<VisitedKind, keyof typeof recentlyVisited> = {
    player: "kindPlayer",
    activity: "kindActivity",
    clan: "kindClan",
    multi: "kindMulti",
    board: "kindBoard",
    stats: "kindStats"
}

export const VisitedKindIcon = ({ kind, className }: { kind: VisitedKind; className?: string }) => {
    const { t } = useTranslations("recently-visited", recentlyVisited)
    const Icon = ICONS[kind]
    return (
        <>
            <Icon aria-hidden className={cn("text-subtle size-4 shrink-0", className)} />
            <span className="sr-only">{t(LABEL_KEYS[kind])}</span>
        </>
    )
}
