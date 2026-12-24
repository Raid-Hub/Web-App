"use client"

import Link from "~/components/Link"
import RightChevron from "~/components/icons/RightChevron"

const DropdownItem = (props: { title: string; onClick?: () => void }) => (
    <div
        className="hover:bg-raise flex min-w-full cursor-pointer items-center justify-between gap-4 p-1 text-sm"
        onClick={props.onClick}>
        <div className="my-[0.3em]">{props.title}</div>
        <RightChevron color="lightGray" sx={24} />
    </div>
)

export const DropdownLink = (props: { href: string; title: string }) => (
    <Link href={props.href} className="w-full">
        <DropdownItem title={props.title} />
    </Link>
)

export const DropdownButton = (props: { onClick: () => void; title: string }) => (
    <DropdownItem title={props.title} onClick={props.onClick} />
)
