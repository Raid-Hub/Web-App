import { type ComponentPropsWithoutRef } from "react"
import { cn } from "~/lib/tw"

export const AccountButton = ({ className, ...props }: ComponentPropsWithoutRef<"button">) => (
    <button
        className={cn(
            "cursor-pointer rounded-[15px] border-none p-[10px] font-extrabold uppercase transition-[background-color] duration-200 ease-out [&:hover:not(:disabled)]:bg-[#ed904e]",
            className
        )}
        {...props}
    />
)
