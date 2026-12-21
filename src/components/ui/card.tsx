import { Slot } from "@radix-ui/react-slot"
import * as React from "react"

import { cn } from "~/lib/tw"

function Card({ className, ...props }: React.ComponentProps<"div">) {
    return (
        <div
            data-slot="card"
            className={cn(
                "bg-card text-card-foreground border-line flex flex-col gap-2 border",
                className
            )}
            {...props}
        />
    )
}

function CardHeader({ className, ...props }: React.ComponentProps<"div">) {
    return (
        <div
            data-slot="card-header"
            className={cn(
                "@container/card-header grid auto-rows-min grid-rows-[auto_auto] items-start gap-1.5 p-2 has-data-[slot=card-action]:grid-cols-[1fr_auto] md:p-4 md:pb-1 [.border-b]:pb-6",
                className
            )}
            {...props}
        />
    )
}

function CardTitle({ className, ...props }: React.ComponentProps<"div">) {
    return (
        <div
            data-slot="card-title"
            className={cn("leading-none font-semibold", className)}
            {...props}
        />
    )
}

function CardDescription({ className, ...props }: React.ComponentProps<"div">) {
    return (
        <div
            data-slot="card-description"
            className={cn("text-muted-foreground text-sm", className)}
            {...props}
        />
    )
}

function CardAction({ className, ...props }: React.ComponentProps<"div">) {
    return (
        <div
            data-slot="card-action"
            className={cn(
                "col-start-2 row-span-2 row-start-1 self-start justify-self-end",
                className
            )}
            {...props}
        />
    )
}

function CardContent({ className, ...props }: React.ComponentProps<"div">) {
    return (
        <div data-slot="card-content" className={cn("p-2 md:p-4 md:pt-1", className)} {...props} />
    )
}

function CardFooter({ className, ...props }: React.ComponentProps<"div">) {
    return (
        <div
            data-slot="card-footer"
            className={cn("flex items-center px-6 [.border-t]:pt-6", className)}
            {...props}
        />
    )
}

function CardArt({ className, children, ...props }: React.ComponentProps<"div">) {
    return (
        <div
            data-slot="card-art"
            className={cn("relative h-28 overflow-hidden", className)}
            {...props}>
            {children}
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/45 to-black/15" />
        </div>
    )
}

function CardArtCaption({
    label,
    title,
    className,
    ...props
}: Omit<React.ComponentProps<"div">, "title"> & {
    label?: React.ReactNode
    title: React.ReactNode
}) {
    return (
        <div
            data-slot="card-art-caption"
            className={cn(
                "absolute right-4 bottom-3 left-4 z-1 flex min-w-0 flex-col gap-0.5",
                className
            )}
            {...props}>
            {label && (
                <span className="text-xs font-medium tracking-wider text-white/60 uppercase tabular-nums">
                    {label}
                </span>
            )}
            <span className="truncate text-base font-bold text-white">{title}</span>
        </div>
    )
}

function CardRows({ className, ...props }: React.ComponentProps<"div">) {
    return (
        <div
            data-slot="card-rows"
            className={cn("divide-line border-line flex flex-col divide-y border-t", className)}
            {...props}
        />
    )
}

function CardRow({
    className,
    accent,
    asChild = false,
    ...props
}: React.ComponentProps<"a"> & { accent?: boolean; asChild?: boolean }) {
    const Comp = asChild ? Slot : "a"
    return (
        <Comp
            data-slot="card-row"
            className={cn(
                "hover:bg-raidhub/5 hover:text-foreground after:text-subtle flex items-center justify-between gap-3 px-4 py-2 text-sm transition-colors after:content-['›']",
                accent ? "text-raidhub" : "text-muted-foreground",
                className
            )}
            {...props}
        />
    )
}

export {
    Card,
    CardAction,
    CardArt,
    CardArtCaption,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardRow,
    CardRows,
    CardTitle
}
