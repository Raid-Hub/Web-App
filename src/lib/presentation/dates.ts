import { CompactAge } from "./CompactAge"

export function toCustomDateString(date: Date, locale: string, timeZone?: string): string {
    return date.toLocaleDateString(locale, {
        month: "long",
        day: "numeric",
        year: "numeric",
        timeZone
    })
}

export function toCustomDateTimeString(date: Date, locale: string): string {
    return date.toLocaleString(locale, {
        month: "numeric",
        day: "numeric",
        year: "numeric",
        hour: "numeric",
        minute: "numeric"
    })
}

export function toMediumDateString(date: Date, locale: string): string {
    return date.toLocaleDateString(locale, { dateStyle: "medium" })
}

export function toShortDateString(date: Date, locale: string): string {
    return date.toLocaleDateString(locale, { dateStyle: "short" })
}

export function toTimeOfDayString(date: Date, locale: string): string {
    return date.toLocaleTimeString(locale, {
        timeZoneName: "short",
        hour: "numeric",
        minute: "numeric"
    })
}

export function toTimestampString(date: Date, locale: string): string {
    return date.toLocaleString(locale, { timeZoneName: "short" })
}

export function compactTimeSince(date: Date, locale?: string) {
    const age = CompactAge.measure(Date.now() - date.getTime())
    const rtf = new Intl.RelativeTimeFormat(
        locale ?? (typeof document === "undefined" ? undefined : document.documentElement.lang),
        { numeric: "always", style: "narrow" }
    )
    switch (age.unit) {
        case "seconds":
            return rtf.format(-age.count, "second")
        case "minutes":
            return rtf.format(-age.count, "minute")
        case "hours":
            return rtf.format(-age.count, "hour")
        case "days":
            return rtf.format(-age.count, "day")
        case "weeks":
            return rtf.format(-age.count, "week")
        case "yearsWeeks":
            return rtf.format(-(age.years * 52 + age.weeks), "week")
    }
}

export function formattedTimeSince(date: Date, locale: string | undefined = undefined): string {
    const now = new Date()
    const secondsPast = Math.floor((now.getTime() - date.getTime()) / 1000)
    const absSecondsPast = Math.abs(secondsPast)

    const rtf = new Intl.RelativeTimeFormat(locale, { numeric: "auto" })

    if (absSecondsPast < 60) {
        return rtf.format(-secondsPast, "second")
    }
    if (absSecondsPast < 3600) {
        return rtf.format(-Math.floor(secondsPast / 60), "minute")
    }
    if (absSecondsPast < 86400) {
        return rtf.format(-Math.floor(secondsPast / 3600), "hour")
    }
    if (absSecondsPast < 2592000) {
        return rtf.format(-Math.floor(secondsPast / 86400), "day")
    }
    if (absSecondsPast < 31536000) {
        return rtf.format(-Math.floor(secondsPast / 2592000), "month")
    }
    return rtf.format(-Math.floor(secondsPast / 31536000), "year")
}
