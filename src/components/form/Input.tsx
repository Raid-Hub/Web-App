"use client"

import React, { type CSSProperties, type InputHTMLAttributes } from "react"
import { cn } from "~/lib/tw"

export type InputProps = {
    $size: number
    $pl?: number
    $insetRight?: number
}

export const Input = React.forwardRef<
    HTMLInputElement,
    InputHTMLAttributes<HTMLInputElement> & InputProps
>(({ $size, $pl, $insetRight, className, style, ...props }, ref) => (
    <input
        ref={ref}
        className={cn(
            "border-input bg-background w-full border transition-colors",
            "pr-(--input-pr) max-lg:pr-(--input-pr-narrow)",
            "placeholder:text-subtle focus-visible:border-foreground/60 focus-visible:ring-ring outline-none focus-visible:ring-1 disabled:cursor-not-allowed disabled:opacity-50",
            className
        )}
        style={
            {
                height: `${$size / 2}em`,
                padding: `${$size / 4}em`,
                paddingLeft: `${$size / 4 + ($pl ?? 0)}em`,
                fontSize: `${$size / 6}rem`,
                "--input-pr": `${$size / 4 + ($insetRight ?? 0)}em`,
                "--input-pr-narrow": `${$size / 4}em`,
                ...style
            } as CSSProperties
        }
        {...props}
    />
))

Input.displayName = "Input"
