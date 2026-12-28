import { cn } from "~/lib/tw"

interface ReportPanelItemBoxProps {
    title: string
    description?: string
    className?: string
    children?: React.ReactNode
}

export const ReportPanelItemBox = ({
    title,
    description,
    className,
    children
}: ReportPanelItemBoxProps) => {
    return (
        <div className={cn("border-line bg-panel flex-1 rounded-md border p-4", className)}>
            <h3 className="mb-2 text-lg font-semibold">{title}</h3>
            {description && <p className="text-muted-foreground mb-3 text-sm">{description}</p>}
            {children}
        </div>
    )
}
