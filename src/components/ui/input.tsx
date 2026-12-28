import * as React from "react"

import { cn } from "~/lib/tw"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
    return (
        <input
            type={type}
            data-slot="input"
            className={cn(
                "file:text-foreground placeholder:text-subtle selection:bg-foreground bg-background border-input selection:text-background flex h-9 w-full min-w-0 rounded-md border px-3 py-1 text-base transition-colors outline-none file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",
                "focus-visible:border-foreground/60 focus-visible:ring-ring focus-visible:ring-1",
                "aria-invalid:border-destructive",
                className
            )}
            {...props}
        />
    )
}

export { Input }
