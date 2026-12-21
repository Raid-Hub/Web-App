"use client"

import { ChevronRight } from "lucide-react"
import { useState, type ReactNode } from "react"
import { cn } from "~/lib/tw"
import { Card, CardContent, CardHeader } from "~/shad/card"

const cardClass =
    "border-border/60 bg-card/65 flex h-full flex-col gap-0 overflow-hidden rounded-lg py-0 shadow-sm"
const headerClass = "relative h-28 cursor-pointer p-0 md:cursor-default"
const contentClass =
    "divide-border/50 bg-muted/15 divide-y overflow-hidden p-0 transition-all duration-200 md:block"

export function HomeCard({ header, children }: { header: ReactNode; children: ReactNode }) {
    const [expanded, setExpanded] = useState(false)

    return (
        <Card className={cardClass}>
            <CardHeader className={headerClass} onClick={() => setExpanded(e => !e)}>
                {header}
                <ChevronRight
                    className={cn(
                        "absolute right-4 bottom-3.5 z-1 size-4 text-white/70 transition-transform md:hidden",
                        expanded && "rotate-90"
                    )}
                />
            </CardHeader>
            <CardContent
                className={cn(
                    contentClass,
                    "flex flex-1 flex-col divide-y-0",
                    expanded
                        ? "max-md:max-h-[2000px] max-md:opacity-100"
                        : "max-md:h-0 max-md:max-h-0 max-md:opacity-0"
                )}>
                {children}
            </CardContent>
        </Card>
    )
}
