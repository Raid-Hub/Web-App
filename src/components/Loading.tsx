import { type ComponentPropsWithoutRef } from "react"
import { cn } from "~/lib/tw"

export const Loading = ({
    $fill = true,
    $speed = 1,
    $alpha = 0.5,
    $borderRadius,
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
    $borderRadius?: string
    $alpha?: number
}) => (
    <div
        className={cn(
            "animate-loading-pulse rounded-[inherit]",
            $fill && "h-full w-full",
            className
        )}
        style={{
            animationDuration: `${$speed * 1.5}s`,
            backgroundColor: `rgba(20, 20, 20, ${$alpha})`,
            ...($borderRadius ? { borderRadius: $borderRadius } : {}),
            ...style
        }}
        {...props}
    />
)
