import { cn } from "~/lib/tw"

const variants = {
    mvp: {
        title: "MVP",
        description: "Most Valuable Player",
        className: "text-raidhub"
    },
    sherpa: {
        title: "Sherpa",
        description: "Guided other players through this activity",
        className: "text-status-info"
    },
    firstClear: {
        title: "First Clear",
        description: "First time completing this activity",
        className: "text-status-success"
    },
    dnf: {
        title: "DNF",
        description: "Did not finish the activity",
        className: "text-subtle"
    }
}

interface PlayerBadgeProps {
    variant: keyof typeof variants
    titleOverride?: string
    className?: string
}
export const PlayerBadge = ({ variant, className, titleOverride }: PlayerBadgeProps) => {
    const { title, description, className: variantClassName } = variants[variant]
    return (
        <span
            title={description}
            className={cn(
                "text-xs font-semibold tracking-wider whitespace-nowrap uppercase",
                variantClassName,
                className
            )}>
            {titleOverride ?? title}
        </span>
    )
}
