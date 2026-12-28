"use client"

import { useCallback, useRef, useState, type ReactNode } from "react"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { useClickOutside } from "~/hooks/util/useClickOutside"
import { usePageChange } from "~/hooks/util/usePageChange"
import header from "~/messages/en/header.json"
import { AccountDropdown } from "./AccountDropdown"

export const AccountIcon = (props: { children: ReactNode }) => {
    const { t } = useTranslations("header", header)
    const [isDropdownOpen, setIsDropdownOpen] = useState(false)
    const ref = useRef<HTMLDivElement>(null)

    const closeDropdown = useCallback(() => {
        setIsDropdownOpen(false)
    }, [])

    useClickOutside(ref, closeDropdown, { enabled: isDropdownOpen, lockout: 50 })
    usePageChange(closeDropdown)

    return (
        <div className="relative" ref={ref}>
            <button
                type="button"
                aria-label={t("accountButton")}
                aria-expanded={isDropdownOpen}
                className="text-muted-foreground hover:text-foreground focus-visible:ring-ring flex h-full w-12 cursor-pointer items-center justify-center transition-colors outline-none hover:bg-white/5 focus-visible:ring-2 focus-visible:ring-inset lg:w-14"
                onClick={() => setIsDropdownOpen(v => !v)}>
                {props.children}
            </button>
            <AccountDropdown isDropdownOpen={isDropdownOpen} />
        </div>
    )
}
