import type * as React from "react"

import { cn } from "~/lib/tw"

function PageHeader({
    label,
    title,
    description,
    actions,
    size = "default",
    className
}: {
    label?: React.ReactNode
    title: React.ReactNode
    description?: React.ReactNode
    actions?: React.ReactNode
    size?: "default" | "hero"
    className?: string
}) {
    return (
        <header
            data-slot="page-header"
            className={cn("mb-6 flex flex-wrap items-end justify-between gap-4", className)}>
            <div className="min-w-0">
                {label && (
                    <p
                        className={cn(
                            size === "hero"
                                ? "text-muted-foreground text-sm"
                                : "text-subtle text-xs font-semibold tracking-wider uppercase"
                        )}>
                        {label}
                    </p>
                )}
                <h1
                    className={cn(
                        "font-bold tracking-tight",
                        size === "hero" ? "text-2xl md:text-4xl" : "text-2xl"
                    )}>
                    {title}
                </h1>
                {description && (
                    <p
                        className={cn(
                            "text-muted-foreground text-sm",
                            size === "hero" ? "mt-3" : "mt-1 max-w-prose"
                        )}>
                        {description}
                    </p>
                )}
            </div>
            {actions}
        </header>
    )
}

export { PageHeader }
