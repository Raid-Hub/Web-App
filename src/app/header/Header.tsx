import { type ReactNode } from "react"

export const Header = (props: { children: ReactNode }) => {
    return (
        <header
            id="header"
            className="h-header border-line-strong bg-site sticky top-0 z-50 min-w-full border-b">
            {props.children}
        </header>
    )
}
