import { type ReactNode } from "react"
import { cn } from "~/lib/tw"

export const SectionHeading = ({
    id,
    action,
    className,
    children
}: {
    id: string
    action?: ReactNode
    className?: string
    children: ReactNode
}) => (
    <div
        className={cn(
            "border-line-strong after:bg-foreground relative mb-3 flex items-baseline justify-between gap-4 border-b pb-2 after:absolute after:-bottom-px after:left-0 after:h-0.5 after:w-8",
            className
        )}>
        <h2 id={id} className="text-base font-semibold">
            {children}
        </h2>
        {action}
    </div>
)
