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

export function compactTimeSince(date: Date) {
    const now = Date.now()
    const diff = now - date.getTime()

    const seconds = Math.floor(diff / 1000)
    if (seconds <= 100) {
        return seconds + "s ago"
    }

    const minutes = Math.floor(diff / (1000 * 60))
    if (minutes <= 60) {
        return minutes + "m ago"
    }

    const hours = Math.floor(diff / (1000 * 60 * 60))
    if (hours <= 48) {
        return hours + "h ago"
    }

    const days = Math.floor(diff / (1000 * 60 * 60 * 24))
    if (days <= 28) {
        return days + "d ago"
    }

    const weeks = Math.floor(diff / (1000 * 60 * 60 * 24 * 7))
    const years = Math.floor(weeks / 52)
    if (years > 0) {
        return years + "y " + (weeks - years * 52) + "w ago"
    } else {
        return weeks + "w ago"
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
