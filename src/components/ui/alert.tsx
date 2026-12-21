import { cva, type VariantProps } from "class-variance-authority"
import * as React from "react"

import { cn } from "~/lib/tw"

const alertVariants = cva("flex items-start gap-3 border px-4 py-2 text-sm leading-relaxed", {
    variants: {
        variant: {
            info: "border-line-strong bg-raise text-foreground",
            warn: "border-status-warning/40 bg-status-warning/10 text-foreground",
            alert: "border-status-error/40 bg-status-error/15 text-foreground"
        }
    },
    defaultVariants: {
        variant: "info"
    }
})

function Alert({
    className,
    variant,
    ...props
}: React.ComponentProps<"div"> & VariantProps<typeof alertVariants>) {
    return (
        <div
            role="alert"
            data-slot="alert"
            className={cn(alertVariants({ variant }), className)}
            {...props}
        />
    )
}

export { Alert, alertVariants }
