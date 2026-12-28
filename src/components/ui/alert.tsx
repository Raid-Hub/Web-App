import { cva, type VariantProps } from "class-variance-authority"
import * as React from "react"

import { cn } from "~/lib/tw"

const alertVariants = cva("block border rounded-md px-4 py-2 text-sm leading-relaxed", {
    variants: {
        variant: {
            info: "border-status-info/40 bg-status-info/15 text-foreground",
            warning: "border-status-warning/40 bg-status-warning/10 text-foreground",
            error: "border-status-error/40 bg-status-error/15 text-foreground",
            neutral: "border-line-strong bg-raise text-foreground"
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
