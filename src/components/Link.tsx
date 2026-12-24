import NextLink from "next/link"
import { type ComponentProps } from "react"

// Every prefetch is a server request we pay for, so links only load a page when followed.
export default function Link(props: ComponentProps<typeof NextLink>) {
    return <NextLink {...props} prefetch={false} />
}
