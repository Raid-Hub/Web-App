import { cn } from "~/lib/tw"
import { Badge } from "~/shad/badge"

const variants = {
    mvp: {
        title: "MVP",
        description: "Most Valuable Player",
        tone: "yellow"
    },
    sherpa: {
        title: "Sherpa",
        description: "Guided other players through this activity",
        tone: "grey"
    },
    firstClear: {
        title: "First Clear",
        description: "First time completing this activity",
        tone: "green"
    },
    dnf: {
        title: "DNF",
        description: "Did not finish the activity",
        tone: "grey"
    }
} as const

interface PlayerBadgeProps {
    variant: keyof typeof variants
    titleOverride?: string
    className?: string
}
export const PlayerBadge = ({ variant, className, titleOverride }: PlayerBadgeProps) => {
    const { title, description, tone } = variants[variant]
    return (
        <Badge variant={tone} title={description} className={cn(className)}>
            {titleOverride ?? title}
        </Badge>
    )
}
