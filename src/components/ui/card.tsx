import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"
import type * as React from "react"

import { cn } from "~/lib/tw"

const cardVariants = cva("text-card-foreground flex flex-col border", {
    variants: {
        variant: {
            default: "bg-card border-line gap-2",
            ledger: "bg-deep border-rule divide-rule divide-y overflow-hidden shadow-md"
        }
    },
    defaultVariants: { variant: "default" }
})

function Card({
    className,
    variant,
    ...props
}: React.ComponentProps<"div"> & VariantProps<typeof cardVariants>) {
    return <div data-slot="card" className={cn(cardVariants({ variant }), className)} {...props} />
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

const cardArtVariants = cva("relative overflow-hidden", {
    variants: {
        size: { default: "h-28", tall: "h-40" }
    },
    defaultVariants: { size: "default" }
})

const cardArtScrimVariants = cva("absolute inset-0", {
    variants: {
        scrim: {
            bottom: "bg-gradient-to-t from-black/90 via-black/45 to-black/15",
            side: "bg-gradient-to-r from-black/80 via-black/45 to-black/20"
        }
    },
    defaultVariants: { scrim: "bottom" }
})

function CardArt({
    className,
    children,
    size,
    scrim,
    ...props
}: React.ComponentProps<"div"> &
    VariantProps<typeof cardArtVariants> &
    VariantProps<typeof cardArtScrimVariants>) {
    return (
        <div data-slot="card-art" className={cn(cardArtVariants({ size }), className)} {...props}>
            {children}
            <div className={cardArtScrimVariants({ scrim })} />
        </div>
    )
}

function CardBanner({
    image,
    faded = false,
    className,
    children,
    ...props
}: React.ComponentProps<"div"> & { image?: string; faded?: boolean }) {
    return (
        <div
            data-slot="card-banner"
            className={cn("relative isolate overflow-hidden", className)}
            {...props}>
            <div
                className={cn(
                    "absolute inset-0 -z-20 bg-[left_2%_center]",
                    faded ? "opacity-5 grayscale" : "opacity-22"
                )}
                style={image ? { backgroundImage: `url(${image})` } : undefined}
            />
            <div className="absolute inset-0 -z-10 bg-gradient-to-r from-black/0 via-black/55 to-black/90" />
            {children}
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
                "hover:bg-raise hover:text-foreground after:text-subtle flex items-center justify-between gap-3 px-4 py-2 text-sm transition-colors after:content-['›']",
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
    CardBanner,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardRow,
    CardRows,
    CardTitle
}
