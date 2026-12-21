import { type CSSProperties, type ReactNode } from "react"
import { cn } from "~/lib/tw"

const ENTRY_ROW_HEIGHT = "2.5625rem"

export const LeaderboardColumns = (props: {
    entriesPerPage: number
    stacked: boolean
    children: ReactNode
}) => (
    <section
        className={cn(
            !props.stacked &&
                "columns-1 gap-x-8 [column-fill:auto] [column-rule:1px_solid_var(--line)] lg:h-[calc(var(--rows-2)*var(--row)+0.5rem)] lg:columns-2 2xl:h-[calc(var(--rows-3)*var(--row)+0.5rem)] 2xl:columns-3"
        )}
        style={
            {
                "--row": ENTRY_ROW_HEIGHT,
                "--rows-2": Math.ceil(props.entriesPerPage / 2),
                "--rows-3": Math.ceil(props.entriesPerPage / 3)
            } as CSSProperties
        }>
        {props.children}
    </section>
)
