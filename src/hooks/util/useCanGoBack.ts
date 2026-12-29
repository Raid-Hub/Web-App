import { useSyncExternalStore } from "react"

type HistoryNavigation = EventTarget & { canGoBack: boolean }

const getNavigation = () => (window as Window & { navigation?: HistoryNavigation }).navigation

const subscribe = (onChange: () => void) => {
    getNavigation()?.addEventListener("currententrychange", onChange)
    return () => getNavigation()?.removeEventListener("currententrychange", onChange)
}

/**
 * True only when the previous history entry belongs to this site, so going back neither leaves it
 * nor does nothing. Browsers without the Navigation API report false.
 */
export const useCanGoBack = () =>
    useSyncExternalStore(
        subscribe,
        () => getNavigation()?.canGoBack ?? false,
        () => false
    )
