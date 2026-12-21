"use client"

import Link from "next/link"
import RightChevron from "~/components/icons/RightChevron"

const DropdownItem = (props: { title: string; onClick?: () => void }) => (
    <div
        className="hover:bg-fg-orange/40 flex min-w-full cursor-pointer items-center justify-between gap-4 p-[0.2rem]"
        onClick={props.onClick}>
        <div className="my-[0.3em]">{props.title}</div>
        <RightChevron color="orange" sx={24} />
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
