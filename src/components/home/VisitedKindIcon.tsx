import { ChartSpline, Layers, Swords, Trophy, User, Users, type LucideIcon } from "lucide-react"
import { RECENTLY_VISITED_LABELS, type VisitedKind } from "~/lib/storage/recentlyVisited"
import { cn } from "~/lib/tw"

const ICONS: Record<VisitedKind, LucideIcon> = {
    player: User,
    activity: Swords,
    clan: Users,
    multi: Layers,
    board: Trophy,
    stats: ChartSpline
}

export const VisitedKindIcon = ({ kind, className }: { kind: VisitedKind; className?: string }) => {
    const Icon = ICONS[kind]
    return (
        <>
            <Icon aria-hidden className={cn("text-subtle size-4 shrink-0", className)} />
            <span className="sr-only">{RECENTLY_VISITED_LABELS[kind]}</span>
        </>
    )
}
