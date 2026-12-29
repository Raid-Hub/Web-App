import { cloneElement, isValidElement, type ComponentProps } from "react"
import Link from "~/components/Link"
import { cn } from "~/lib/tw"

export const TooltipWrapper = ({
    title,
    children
}: {
    title: string
    id: string
    children: JSX.Element
}) => (isValidElement(children) ? cloneElement(children, { title } as { title: string }) : children)

export const ExtLink = ({ className, ...props }: ComponentProps<typeof Link>) => (
    <Link target="_blank" className={cn("flex", className)} {...props} />
)
