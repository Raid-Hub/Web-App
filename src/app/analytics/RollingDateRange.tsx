"use client"

import { useSyncExternalStore } from "react"
import { useLocale } from "~/components/providers/LocaleManager"
import { toMediumDateString } from "~/lib/presentation/dates"

const subscribe = () => () => undefined

/** The last few days up to now. Left blank in the static HTML, which would otherwise carry the build date and fail to hydrate on any later day. */
export const RollingDateRange = ({ days }: { days: number }) => {
    const { locale } = useLocale()
    const hydrated = useSyncExternalStore(
        subscribe,
        () => true,
        () => false
    )
    if (!hydrated) return "\u00a0"

    const now = new Date()
    const start = new Date(now)
    start.setDate(now.getDate() - days)

    return `${toMediumDateString(start, locale)} - ${toMediumDateString(now, locale)}`
}
