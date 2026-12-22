import * as React from "react"

import { cn } from "~/lib/tw"

function PageHeader({
    label,
    title,
    description,
    actions,
    className
}: {
    label?: React.ReactNode
    title: React.ReactNode
    description?: React.ReactNode
    actions?: React.ReactNode
    className?: string
}) {
    return (
        <header
            data-slot="page-header"
            className={cn("mb-6 flex flex-wrap items-end justify-between gap-4", className)}>
            <div className="min-w-0">
                {label && (
                    <p className="text-subtle text-xs font-semibold tracking-wider uppercase">
                        {label}
                    </p>
                )}
                <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
                {description && (
                    <p className="text-muted-foreground mt-1 max-w-prose text-sm">{description}</p>
                )}
            </div>
            {actions}
        </header>
    )
}

export { PageHeader }
