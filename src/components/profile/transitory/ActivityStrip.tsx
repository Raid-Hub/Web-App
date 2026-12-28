import { Clock } from "lucide-react"
import { type ReactNode } from "react"
import { Badge } from "~/shad/badge"
import { Card } from "~/shad/card"

export const ActivityStrip = ({
    image,
    duration,
    label,
    title,
    children
}: {
    image: ReactNode
    duration: string
    label: ReactNode
    title: ReactNode
    children: ReactNode
}) => (
    <Card className="bg-card/65 gap-0 overflow-hidden md:flex-row">
        <div className="border-line-strong relative h-24 shrink-0 max-md:border-b-4 md:h-auto md:min-h-24 md:w-64 md:border-r-4">
            {image}
            <Badge variant="splash" className="absolute bottom-2 left-2 tabular-nums">
                <Clock aria-hidden />
                {duration}
            </Badge>
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-3 p-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="min-w-0">
                <div className="text-subtle text-xs font-medium tracking-widest uppercase">
                    {label}
                </div>
                <div className="mt-1 flex min-w-0 items-center gap-2">{title}</div>
            </div>
            {children}
        </div>
    </Card>
)
