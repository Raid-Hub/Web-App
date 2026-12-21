import { type ComponentPropsWithoutRef } from "react"
import { cn } from "~/lib/tw"

export const Loading = ({
    $fill = true,
    $speed = 1,
    $alpha = 0.5,
    $flex: _flex,
    $minWidth: _minWidth,
    $minHeight: _minHeight,
    className,
    style,
    ...props
}: ComponentPropsWithoutRef<"div"> & {
    $flex?: number
    $fill?: boolean
    $speed?: number
    $minWidth?: string
    $minHeight?: string
    $alpha?: number
}) => (
    <div
        className={cn("animate-loading-pulse bg-panel", $fill && "h-full w-full", className)}
        style={{
            animationDuration: `${$speed * 1.5}s`,
            opacity: $alpha,
            ...style
        }}
        {...props}
    />
)
