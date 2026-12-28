import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"
import * as React from "react"

import { cn } from "~/lib/tw"

const buttonVariants = cva(
    "cursor-pointer inline-flex rounded-md items-center justify-center gap-2 whitespace-nowrap text-sm font-semibold transition-colors disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0 outline-none focus-visible:ring-2 focus-visible:ring-ring aria-invalid:border-destructive",
    {
        variants: {
            variant: {
                default: "bg-foreground text-background hover:bg-foreground/90",
                destructive:
                    "border border-destructive/50 text-destructive hover:bg-destructive/10 focus-visible:ring-destructive/40",
                constructive: "bg-status-success text-black hover:bg-status-success/90",
                outline: "border border-line-strong bg-transparent hover:bg-white/5",
                secondary: "bg-raise text-foreground hover:bg-white/10",
                ghost: "text-muted-foreground hover:bg-white/5 hover:text-foreground",
                link: "text-hyperlink underline-offset-4 hover:underline"
            },
            size: {
                default: "h-9 px-4 py-2 has-[>svg]:px-3",
                sm: "h-8 gap-1.5 px-3 has-[>svg]:px-2.5",
                lg: "h-10 px-6 has-[>svg]:px-4",
                icon: "size-9"
            }
        },
        defaultVariants: {
            variant: "default",
            size: "default"
        }
    }
)

const Button = React.forwardRef<
    HTMLButtonElement,
    React.ComponentProps<"button"> &
        VariantProps<typeof buttonVariants> & {
            asChild?: boolean
        }
>(({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button"

    return (
        <Comp
            ref={ref}
            data-slot="button"
            className={cn(
                "disabled:cursor-not-allowed",
                buttonVariants({ variant, size, className })
            )}
            {...props}
        />
    )
})
Button.displayName = "Button"

export { Button, buttonVariants }
