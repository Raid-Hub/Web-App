"use client"

import { ChevronDown } from "lucide-react"
import { usePathname } from "next/navigation"
import {
    useCallback,
    useEffect,
    useRef,
    useState,
    type ComponentType,
    type KeyboardEvent,
    type MouseEvent
} from "react"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { useClickOutside } from "~/hooks/util/useClickOutside"
import { usePageChange } from "~/hooks/util/usePageChange"
import { cn } from "~/lib/tw"
import header from "~/messages/en/header.json"
import { CommunityMenu } from "./CommunityMenu"
import { LeaderboardsMenu } from "./LeaderboardsMenu"
import { RaidsMenu } from "./RaidsMenu"

type MenuId = "raids" | "leaderboards" | "community"

const menus: {
    id: MenuId
    section: RegExp
    Menu: ComponentType
    panelClassName: string
}[] = [
    {
        id: "raids",
        section: /^\/leaderboards\/(?!individual\/global\/)/,
        Menu: RaidsMenu,
        panelClassName: "lg:w-[53rem]"
    },
    {
        id: "leaderboards",
        section: /^\/leaderboards\/individual\/global\//,
        Menu: LeaderboardsMenu,
        panelClassName: "lg:w-[42rem]"
    },
    {
        id: "community",
        section: /^\/(clans?|analytics|faq)(\/|$)/,
        Menu: CommunityMenu,
        panelClassName: "lg:w-[38rem]"
    }
]

export const HeaderNav = () => {
    const { t } = useTranslations("header", header)
    const pathname = usePathname()
    const [openMenuId, setOpenMenuId] = useState<MenuId | null>(null)
    const navRef = useRef<HTMLElement>(null)
    const hoverTimer = useRef<ReturnType<typeof setTimeout>>(undefined)

    const showMenu = useCallback((menuId: MenuId | null) => {
        clearTimeout(hoverTimer.current)
        setOpenMenuId(menuId)
    }, [])
    const closeMenu = useCallback(() => showMenu(null), [showMenu])

    useClickOutside(navRef, closeMenu, { enabled: openMenuId !== null })
    usePageChange(closeMenu)
    useEffect(() => () => clearTimeout(hoverTimer.current), [])

    // The delay lets the pointer cut across a neighbouring tab on its way into an open panel.
    const showMenuOnHover = (menuId: MenuId | null, pointerType: string) => {
        if (pointerType !== "mouse") return

        clearTimeout(hoverTimer.current)
        hoverTimer.current = setTimeout(() => setOpenMenuId(menuId), 120)
    }

    const handleTriggerClick = (event: MouseEvent, menuId: MenuId) => {
        const isKeyboardClick = event.detail === 0
        const isHoverDevice = window.matchMedia("(hover: hover)").matches

        // Hovering has already opened the panel, so toggling here would close it under the pointer.
        if (isHoverDevice && !isKeyboardClick) return showMenu(menuId)

        showMenu(openMenuId === menuId ? null : menuId)
    }

    const handleKeyDown = (event: KeyboardEvent) => {
        if (event.key !== "Escape" || !openMenuId) return

        navRef.current?.querySelector<HTMLElement>("[aria-expanded=true]")?.focus()
        closeMenu()
    }

    return (
        <nav
            ref={navRef}
            aria-label={t("nav.label")}
            onKeyDown={handleKeyDown}
            onBlur={event => {
                if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) {
                    closeMenu()
                }
            }}
            className="max-lg:border-line max-lg:col-span-2 max-lg:row-start-2 max-lg:border-t">
            <ul className="flex h-full">
                {menus.map(({ id, section, Menu, panelClassName }) => {
                    const isOpen = openMenuId === id

                    return (
                        <li
                            key={id}
                            className="max-lg:grow lg:relative"
                            onPointerEnter={event => showMenuOnHover(id, event.pointerType)}
                            onPointerLeave={event => showMenuOnHover(null, event.pointerType)}>
                            <button
                                type="button"
                                aria-expanded={isOpen}
                                aria-controls={isOpen ? `header-menu-${id}` : undefined}
                                onClick={event => handleTriggerClick(event, id)}
                                className={cn(
                                    "text-muted-foreground hover:text-foreground focus-visible:ring-ring relative flex h-full w-full cursor-pointer items-center justify-center gap-1.5 px-4 text-sm font-semibold whitespace-nowrap transition-colors outline-none focus-visible:ring-2 focus-visible:ring-inset",
                                    section.test(pathname) &&
                                        "text-foreground after:bg-logo after:absolute after:inset-x-4 after:-bottom-px after:h-0.5",
                                    isOpen && "text-foreground bg-white/5"
                                )}>
                                {t(`nav.${id}`)}
                                <ChevronDown
                                    aria-hidden
                                    className={cn(
                                        "size-3.5 transition-transform",
                                        isOpen && "rotate-180"
                                    )}
                                />
                            </button>
                            {isOpen && (
                                <div
                                    id={`header-menu-${id}`}
                                    onClick={event => {
                                        if ((event.target as Element).closest("a")) closeMenu()
                                    }}
                                    className={cn(
                                        "bg-popover border-line-strong absolute top-full left-0 max-h-[calc(100dvh-var(--header-height))] overflow-y-auto border p-3 shadow-lg shadow-black/40 max-lg:right-0 max-lg:border-x-0 lg:rounded-b-lg",
                                        panelClassName
                                    )}>
                                    <Menu />
                                </div>
                            )}
                        </li>
                    )
                })}
            </ul>
        </nav>
    )
}
