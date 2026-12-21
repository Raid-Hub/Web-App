"use client"

import { useCallback, useRef, useState, type ReactNode } from "react"
import { useClickOutside } from "~/hooks/util/useClickOutside"
import { usePageChange } from "~/hooks/util/usePageChange"
import { AccountDropdown } from "./AccountDropdown"

export const AccountIcon = (props: { children: ReactNode }) => {
    const [isDropdownOpen, setIsDropdownOpen] = useState(false)
    const ref = useRef<HTMLDivElement>(null)

    const closeDropdown = useCallback(() => {
        setIsDropdownOpen(false)
    }, [])

    useClickOutside(ref, closeDropdown, { enabled: isDropdownOpen, lockout: 50 })
    usePageChange(closeDropdown)

    return (
        <div className="relative" ref={ref}>
            <div
                className="relative flex aspect-square cursor-pointer items-center justify-center gap-4 overflow-hidden"
                onClick={() => setIsDropdownOpen(v => !v)}>
                {props.children}
            </div>
            <AccountDropdown isDropdownOpen={isDropdownOpen} />
        </div>
    )
}
