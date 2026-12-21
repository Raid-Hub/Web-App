import { type HTMLAttributes } from "react"
import { cn } from "~/lib/tw"

export const TabSelector = ({ className, ...props }: HTMLAttributes<HTMLDivElement>) => (
    <div
        className={cn(
            "flex flex-wrap items-end justify-start gap-0 p-2",
            "[&_[aria-selected]:not([aria-selected=true])]:border-line-dark [&_[aria-selected]]:border-b-[1.5px] [&_[aria-selected]]:transition-[border] [&_[aria-selected]]:duration-150 [&_[aria-selected]]:ease-in",
            "[&_[aria-selected=true]]:border-brand",
            "[&>*]:cursor-pointer",
            "max-md:[&_h4]:text-[0.75rem]",
            className
        )}
        {...props}
    />
)
