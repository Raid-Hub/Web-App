import { cva, type VariantProps } from "class-variance-authority"
import * as React from "react"

import { cn } from "~/lib/tw"

const alertVariants = cva("", {
    variants: {
        variant: {
            info: "bg-status-info text-fg-white",
            warning: "bg-status-warning text-black",
            error: "bg-status-error text-fg-white",
            neutral: "bg-surface-medium text-fg-white"
        }
    },
    defaultVariants: {
        variant: "neutral"
    }
})

function Alert({
    className,
    variant,
    ...props
}: React.ComponentProps<"div"> & VariantProps<typeof alertVariants>) {
    return (
        <div
            data-slot="alert"
            role="alert"
            className={cn(alertVariants({ variant }), className)}
            {...props}
        />
    )
}

export { Alert, alertVariants }
