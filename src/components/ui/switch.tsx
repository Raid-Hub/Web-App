import * as React from "react"

import { cn } from "~/lib/tw"

function Switch({
    className,
    onCheckedChange,
    ...props
}: Omit<React.ComponentProps<"input">, "type" | "role" | "onChange"> & {
    onCheckedChange?: (checked: boolean) => void
}) {
    return (
        <input
            data-slot="switch"
            type="checkbox"
            role="switch"
            onChange={event => onCheckedChange?.(event.target.checked)}
            className={cn(
                "focus-visible:ring-ring/50 relative m-0 block h-5 w-10 shrink-0 cursor-pointer appearance-none rounded-full bg-[#272727] transition-colors duration-300 ease-in-out outline-none checked:bg-[#ffa500] focus-visible:ring-[3px] disabled:cursor-not-allowed disabled:opacity-50",
                "before:absolute before:top-[5%] before:left-[4%] before:h-[90%] before:w-[45%] before:rounded-full before:bg-white before:transition-all before:duration-300 before:content-['']",
                "checked:before:left-[96%] checked:before:-translate-x-full",
                className
            )}
            {...props}
        />
    )
}

export { Switch }
