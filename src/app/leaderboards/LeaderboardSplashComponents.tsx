import Link from "next/link"
import { cloneElement, isValidElement, type ComponentProps } from "react"
import { cn } from "~/lib/tw"

export const Splash = (props: {
    title: string
    subtitle?: string
    tertiaryTitle: string
    children: React.ReactNode
}) => (
    <div className="relative mb-4 w-full max-w-full overflow-auto border border-[color-mix(in_srgb,var(--color-line-dark),#0000_40%)] bg-[color-mix(in_srgb,var(--color-surface-dark),#0000_40%)] p-2 transition-transform duration-100 ease-in-out">
        <div className="flex flex-col items-center justify-center gap-0 p-4">
            <h4 className="text-fg-secondary my-[0.25em] text-[1rem] font-light tracking-[0.25cap] uppercase">
                {props.tertiaryTitle}
            </h4>
            <h1 className="my-0 text-center text-[2rem] [text-shadow:3px_0px_7px_rgba(81,67,21,0.8),-3px_0px_7px_rgba(81,67,21,0.8),0px_4px_7px_rgba(81,67,21,0.8)] min-[1440px]:text-[3rem]">
                {props.title}
            </h1>
            {props.subtitle && (
                <div className="text-center text-[1.75rem] [text-shadow:3px_0px_7px_rgba(81,67,21,0.8),-3px_0px_7px_rgba(81,67,21,0.8),0px_4px_7px_rgba(81,67,21,0.8)] min-[1440px]:text-[2.75rem]">
                    {props.subtitle}
                </div>
            )}
        </div>
        {props.children}
    </div>
)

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
