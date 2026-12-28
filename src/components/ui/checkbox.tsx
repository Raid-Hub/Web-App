"use client"

import * as CheckboxPrimitive from "@radix-ui/react-checkbox"
import { CheckIcon } from "lucide-react"
import * as React from "react"

import { cn } from "~/lib/tw"

function Checkbox({ className, ...props }: React.ComponentProps<typeof CheckboxPrimitive.Root>) {
    return (
        <CheckboxPrimitive.Root
            data-slot="checkbox"
            className={cn(
                "peer border-input data-[state=checked]:bg-foreground data-[state=checked]:border-foreground focus-visible:border-foreground/60 focus-visible:ring-ring aria-invalid:border-destructive data-[state=checked]:text-background size-4 shrink-0 rounded-xs border transition-colors outline-none focus-visible:ring-1 disabled:cursor-not-allowed disabled:opacity-50",
                className
            )}
            {...props}>
            <CheckboxPrimitive.Indicator
                data-slot="checkbox-indicator"
                className="flex items-center justify-center text-current transition-none">
                <CheckIcon className="size-3.5" />
            </CheckboxPrimitive.Indicator>
        </CheckboxPrimitive.Root>
    )
}

export { Checkbox }
