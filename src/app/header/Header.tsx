import { type ReactNode } from "react"

export const Header = (props: { children: ReactNode }) => {
    return (
        <header
            id="header"
            className="h-header bg-background/85 border-line sticky top-0 z-50 min-w-full border-b p-2">
            {props.children}
            <div className="absolute top-0 left-0 -z-1 size-full backdrop-blur-[8px]" />
        </header>
    )
}
