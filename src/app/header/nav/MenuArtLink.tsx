import Link from "next/link"
import { type ReactNode } from "react"
import { cn } from "~/lib/tw"
import { CardArt, CardArtCaption } from "~/shad/card"

export const MenuArtLink = (props: {
    href: string
    title: string
    description?: string | null
    className?: string
    children: ReactNode
}) => (
    <Link href={props.href} className={cn("select-frame block rounded-md", props.className)}>
        <CardArt className="h-full min-h-32 rounded-md">
            {props.children}
            <CardArtCaption
                title={<span className="whitespace-normal">{props.title}</span>}
                label={props.description}
            />
        </CardArt>
    </Link>
)
