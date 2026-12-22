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
            "border-collapse",
            "[&_:is(th,td)]:border-line [&_:is(th,td)]:border-b [&_:is(th,td)]:px-(--table-px) [&_:is(th,td)]:py-(--table-py)",
            "[&_th]:text-subtle [&_th]:border-line-strong [&_th]:text-left [&_th]:text-xs [&_th]:font-semibold [&_th]:tracking-wider [&_th]:uppercase",
            "[&_td]:text-sm [&_td]:tabular-nums",
            "[&_tbody_tr:hover]:bg-raidhub/5",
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
