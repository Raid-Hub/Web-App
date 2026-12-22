import { type CSSProperties, type TableHTMLAttributes } from "react"
import { cn } from "~/lib/tw"

export const Table = ({
    padding,
    centered,
    className,
    style,
    ...props
}: TableHTMLAttributes<HTMLTableElement> & {
    padding?: number
    centered?: true
}) => (
    <table
        className={cn(
            "bg-surface-dark/40 border-collapse",
            "[&_tr:nth-child(even)]:bg-surface-medium/20",
            "[&_:is(th,td)]:border-line-dark/60 [&_:is(th,td)]:border-y [&_:is(th,td)]:px-(--table-px) [&_:is(th,td)]:py-(--table-py)",
            "[&_:is(th,td)]:text-[0.875rem] [&_:is(th,td)]:font-medium [&_:is(th,td)]:tracking-[0.04em] max-md:[&_:is(th,td)]:text-[0.75rem]",
            "[&_:is(th,td):first-child]:border-l [&_:is(th,td):last-child]:border-r",
            "[&_th]:text-left",
            centered && "[&_td]:text-center",
            className
        )}
        style={
            {
                "--table-py": `${padding ?? 1}rem`,
                "--table-px": `${(padding ?? 1) * 1.5}rem`,
                ...style
            } as CSSProperties
        }
        {...props}
    />
)
