"use client"

import Link from "next/link"
import RightChevron from "~/components/icons/RightChevron"

const itemClassName =
    "hover:bg-raise rounded-sm focus-visible:ring-ring flex w-full cursor-pointer items-center justify-between gap-4 p-1 text-left text-sm outline-none focus-visible:ring-2 focus-visible:ring-inset"

const DropdownItemContent = (props: { title: string }) => (
    <>
        <span className="my-[0.3em]">{props.title}</span>
        <RightChevron color="lightGray" sx={24} />
    </>
)

export const DropdownLink = (props: { href: string; title: string }) => (
    <Link href={props.href} className={itemClassName}>
        <DropdownItemContent title={props.title} />
    </Link>
)

export const DropdownButton = (props: { onClick: () => void; title: string }) => (
    <button type="button" className={itemClassName} onClick={props.onClick}>
        <DropdownItemContent title={props.title} />
    </button>
)
