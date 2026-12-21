import { type ComponentPropsWithoutRef } from "react"
import { cn } from "~/lib/tw"

export const Loading = ({
    fill = true,
    speed = 1,
    alpha = 0.5,
    borderRadius,
    className,
    style,
    ...props
}: ComponentPropsWithoutRef<"div"> & {
    fill?: boolean
    speed?: number
    borderRadius?: string
    alpha?: number
}) => (
    <div
        className={cn(
            "animate-loading-pulse rounded-[inherit]",
            fill && "h-full w-full",
            className
        )}
        style={{
            animationDuration: `${speed * 1.5}s`,
            backgroundColor: `rgba(20, 20, 20, ${alpha})`,
            ...(borderRadius ? { borderRadius } : {}),
            ...style
        }}
        {...props}
    />
)
