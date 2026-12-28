import Link from "next/link"
import { type ComponentProps } from "react"
import { cn } from "~/lib/tw"

export const SlotLink = ({ className, ...props }: ComponentProps<typeof Link>) => (
    <Link
        className={cn(
            "bg-raise hover:bg-accent hover:border-foreground focus-visible:border-foreground border-line flex min-w-0 items-center rounded-md border text-sm font-medium",
            className
        )}
        {...props}
    />
)
