"use client"

import React, { type CSSProperties, type InputHTMLAttributes } from "react"
import { cn } from "~/lib/tw"

export type InputProps = {
    size: number
    paddingLeft?: number
    insetRight?: number
}

export const Input = React.forwardRef<
    HTMLInputElement,
    Omit<InputHTMLAttributes<HTMLInputElement>, "size"> & InputProps
>(({ size, paddingLeft, insetRight, className, style, ...props }, ref) => (
    <input
        ref={ref}
        className={cn(
            "border-line-dark/40 bg-surface-medium/20 w-full border shadow-[0_1px_2px_rgba(0,0,0,0.1)] transition-[color] duration-200 ease-[ease]",
            "pr-(--input-pr) max-lg:pr-(--input-pr-narrow)",
            "placeholder:text-fg-tertiary/40 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50",
            className
        )}
        style={
            {
                height: `${size / 2}em`,
                padding: `${size / 4}em`,
                paddingLeft: `${size / 4 + (paddingLeft ?? 0)}em`,
                fontSize: `${size / 6}rem`,
                borderRadius: `${size * 1.5}px`,
                "--input-pr": `${size / 4 + (insetRight ?? 0)}em`,
                "--input-pr-narrow": `${size / 4}em`,
                ...style
            } as CSSProperties
        }
        {...props}
    />
))

Input.displayName = "Input"
