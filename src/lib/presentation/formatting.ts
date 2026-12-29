import { round } from "../math"

const getLocale = (locale?: string) =>
    locale ??
    (typeof document === "undefined" ? undefined : document.documentElement.lang || undefined)

const formatDurationUnit = (
    count: number,
    unit: Intl.NumberFormatOptions["unit"],
    locale?: string,
    unitDisplay: Intl.NumberFormatOptions["unitDisplay"] = "narrow"
) =>
    new Intl.NumberFormat(getLocale(locale), {
        style: "unit",
        unit,
        unitDisplay
    }).format(count)

export function formattedNumber(num: number, locale: string, places = 2): string {
    return round(num, places).toLocaleString(locale)
}

export function truncatedNumber(num: number, locale: string): string {
    if (num < 100000) {
        return formattedNumber(num, locale)
    } else if (num < 1000000) {
        return formattedNumber(Math.floor(num / 1000), locale) + "k"
    } else {
        return formattedNumber(Math.floor(num / 1000000), locale) + "M"
    }
}

export function secondsToString(seconds: number, locale?: string): string {
    const time = Math.round(seconds)
    if (time < 60) {
        return formatDurationUnit(time, "second", locale, "long")
    } else if (time < 3600) {
        return formatDurationUnit(Math.floor(time / 60), "minute", locale, "long")
    } else {
        return formatDurationUnit(Math.floor(time / 3600), "hour", locale, "long")
    }
}

export function secondsToHMS(
    seconds: number,
    alwaysIncludeSeconds: boolean,
    locale?: string
): string {
    let time = Math.round(seconds)
    const hours = Math.floor(time / 3600)
    time -= hours * 3600
    const minutes = Math.floor(time / 60)
    time -= minutes * 60
    return [
        hours ? formatDurationUnit(hours, "hour", locale) : "",
        hours || minutes ? formatDurationUnit(minutes, "minute", locale) : "",
        !hours || alwaysIncludeSeconds ? formatDurationUnit(time, "second", locale) : ""
    ]
        .filter(Boolean)
        .join(" ")
}

export function secondsToYDHMS(totalSeconds: number, count = 5, locale?: string): string {
    let time = Math.round(totalSeconds)
    const seconds = time % 60
    time -= seconds
    time /= 60

    const minutes = time % 60
    time -= minutes
    time /= 60

    const hours = time % 24
    time -= hours
    time /= 24

    const days = time % 365
    time -= days
    time /= 365

    const years = time
    const result = [
        years ? formatDurationUnit(years, "year", locale) : "",
        days ? formatDurationUnit(days, "day", locale) : "",
        hours ? formatDurationUnit(hours, "hour", locale) : "",
        minutes ? formatDurationUnit(minutes, "minute", locale) : "",
        seconds ? formatDurationUnit(seconds, "second", locale) : ""
    ].filter(Boolean)

    if (!result.length) {
        result.push(formatDurationUnit(0, "second", locale))
    }

    return result.slice(0, count).join(" ")
}

export function wrapText(text: string, maxChars: number): string {
    if (text.length <= maxChars) {
        return text
    }

    const lines: string[] = []
    let current = ""

    for (const word of text.split(" ")) {
        if (!current) {
            current = word
            continue
        }

        const next = `${current} ${word}`
        if (next.length <= maxChars) {
            current = next
        } else {
            lines.push(current)
            current = word
        }
    }

    if (current) {
        lines.push(current)
    }

    return lines.join("\n")
}

const domParser = typeof window !== "undefined" ? new DOMParser() : null
export const decodeHtmlEntities = (html: string) => {
    if (typeof window === "undefined") return html
    const doc = domParser!.parseFromString(html, "text/html")
    return doc.body.textContent ?? ""
}
